// src/components/charts/LineChart.jsx
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, LineElement, PointElement,
         LinearScale, CategoryScale, Filler, Tooltip } from 'chart.js'
ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip)
export default function LineChart({ labels, data, label='' }) {
  const chartData = { labels, datasets: [{
    label, data, borderColor:'#6366f1',
    backgroundColor:'rgba(99,102,241,0.08)', tension:0.3, fill:true, pointRadius:0
  }]}
  return <Line data={chartData}
    options={{ responsive:true, plugins:{ legend:{ display:false }}}} />
}