from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema, OpenApiParameter
from .services import get_whale_stats, get_whale_by_symbol

@extend_schema(
    summary="Get overall whale trading statistics",
    description="Returns total USD volume and transaction count for whale trades within a given timeframe.",
    parameters=[
        OpenApiParameter(
            name="hours", 
            type=int, 
            location=OpenApiParameter.QUERY, 
            description="Timeframe in hours (default: 24)",
            default=24
        )
    ],
    responses={200: dict} # Explicitly tells Swagger this returns a JSON object
)
@api_view(['GET'])
def whale_stats(request):
    try:
        hours = int(request.query_params.get('hours', 24))
    except ValueError:
        hours = 24
    return Response(get_whale_stats(hours))

@extend_schema(
    summary="Get whale volume breakdown by symbol",
    description="Returns a list of symbols with their total USD volume and trade counts.",
    parameters=[
        OpenApiParameter(
            name="hours", 
            type=int, 
            location=OpenApiParameter.QUERY, 
            description="Timeframe in hours (default: 24)",
            default=24
        )
    ],
    responses={200: list} # Explicitly tells Swagger this returns a list of objects
)
@api_view(['GET'])  
def whale_by_symbol(request):
    try:
        hours = int(request.query_params.get('hours', 24))
    except ValueError:
        hours = 24
    return Response(list(get_whale_by_symbol(hours)))