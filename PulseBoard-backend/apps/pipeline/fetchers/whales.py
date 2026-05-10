import requests
from django.conf import settings
from django.utils.dateparse import parse_datetime
from django.utils import timezone as dj_timezone
from apps.whales.models import WhaleTransaction
from datetime import datetime, timezone

HEADERS = {'X-CMC_PRO_API_KEY': settings.CMC_API_KEY}
BASE    = settings.CMC_BASE_URL
MIN_USD = float(getattr(settings, 'CMC_WHALE_MIN_USD', 50000))

NETWORKS = ['ethereum', 'bsc', 'solana', 'polygon', 'base']

def _get_top_pair_ids(network):
    """Fetch top DEX pairs. Fixed the 400 error by removing complex sorting."""
    try:
        # Simplified params to avoid 400 errors from strict CMC V4 sorting rules
        params = {
            'network_slug': network,
            'limit': 10
        }
        
        resp = requests.get(
            f"{BASE}/v4/dex/pairs/latest",
            headers=HEADERS,
            params=params,
            timeout=10
        )
        
        if resp.status_code != 200:
            print(f"CMC Error {resp.status_code} for {network}: {resp.text}")
            return []

        data = resp.json().get('data', [])
        # V4 usually returns a list directly or a dict with a 'pairs' key
        return data.get('pairs', []) if isinstance(data, dict) else data
    except Exception as e:
        print(f"Request failed for {network}: {e}")
        return []

def _process_trades(trades, pair_data, network):
    saved = 0
    if not trades: return 0
    if isinstance(trades, dict): trades = trades.get('trades', [])

    for t in trades:
        quote_amount = float(t.get('quote_volume', 0) or 0)
        if quote_amount < MIN_USD: continue

        tx_hash = t.get('transaction_hash') or f"tx-{t.get('timestamp')}-{pair_data.get('id')}"
        
        tx_ts = t.get('timestamp') or t.get('time')
        try:
            tx_at = (parse_datetime(tx_ts) if isinstance(tx_ts, str) 
                     else datetime.fromtimestamp(int(tx_ts), tz=timezone.utc))
        except:
            tx_at = dj_timezone.now()

        _, created = WhaleTransaction.objects.update_or_create(
            tx_hash=tx_hash,
            defaults={
                'pair_name': f"{pair_data.get('base_asset_symbol')}/{pair_data.get('quote_asset_symbol')}",
                'dex_name': pair_data.get('dex_slug', 'DEX').replace('-', ' ').title(),
                'network': network,
                'base_symbol': pair_data.get('base_asset_symbol'),
                'quote_symbol': pair_data.get('quote_asset_symbol'),
                'base_amount': float(t.get('base_volume', 0) or 0),
                'quote_amount': quote_amount,
                'price_usd': float(t.get('price', 0) or 0),
                'trade_type': str(t.get('type', 'buy')).lower(),
                'tx_at': tx_at,
            }
        )
        if created: saved += 1
    return saved

def _fetch_trades_logic(pair, network):
    """Try primary endpoint, then fallback."""
    pair_addr = pair.get('contract_address')
    
    # Endpoint A: Latest trades by contract
    if pair_addr:
        try:
            resp = requests.get(
                f"{BASE}/v4/dex/pairs/trade/latest",
                headers=HEADERS,
                params={'network_slug': network, 'contract_address': pair_addr, 'limit': 15},
                timeout=10
            )
            if resp.status_code == 200:
                return _process_trades(resp.json().get('data', []), pair, network)
        except: pass

    # Endpoint B: Specific pair ID trades
    pair_id = pair.get('id')
    if pair_id:
        try:
            resp = requests.get(
                f"{BASE}/v4/dex/pairs/{pair_id}/trades",
                headers=HEADERS,
                params={'limit': 15},
                timeout=10
            )
            if resp.status_code == 200:
                return _process_trades(resp.json().get('data', []), pair, network)
        except: pass
            
    return 0

def fetch_whale_transactions(target_network=None):
    networks_to_check = [target_network] if target_network else NETWORKS
    total_saved = 0
    
    for net in networks_to_check:
        pairs = _get_top_pair_ids(net)
        if not pairs: continue
        
        for pair in pairs[:3]: # Keep limit small to save API credits
            total_saved += _fetch_trades_logic(pair, net)
            
    return total_saved