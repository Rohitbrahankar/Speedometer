// // import { useEffect, useState } from "react";
// // import { Line } from "react-chartjs-2";
// // import "chart.js/auto";

// // function App() {

// //   const [speed,setSpeed] = useState(0);
// //   const [history,setHistory] = useState([]);

// //   useEffect(() => {

// //     const ws = new WebSocket("ws://localhost:8000/ws");

// //     ws.onmessage = (event) => {
// //       const data = JSON.parse(event.data);

// //       setSpeed(data.speed);

// //       setHistory(prev => {
// //         const updated = [...prev,data.speed];
// //         return updated.slice(-50);
// //       });
// //     };

// //   }, []);

// //   const chartData = {
// //     labels: history.map((_,i)=>i),
// //     datasets:[{
// //       label:"Speed",
// //       data:history
// //     }]
// //   };

// //   return (
// //     <div style={{textAlign:"center"}}>
// //       <h1>🚗 Speedometer Dashboard</h1>
// //       <h2>{speed} km/h</h2>

// //       <div style={{width:"600px",margin:"auto"}}>
// //         <Line data={chartData}/>
// //       </div>
// //     </div>
// //   );
// // }

// // export default App;


// import React, { useEffect, useState } from "react";
// import { Line } from "react-chartjs-2";
// import "chart.js/auto";

// function App() {

//   const [speed, setSpeed] = useState(0);
//   const [history, setHistory] = useState([]);

//   useEffect(() => {

//     const ws = new WebSocket("ws://localhost:8000/ws");

//     ws.onopen = () => {
//       console.log("Connected to WebSocket");
//     };

//     ws.onmessage = (event) => {

//       const data = JSON.parse(event.data);

//       setSpeed(data.speed);

//       setHistory(prev => {
//         const updated = [...prev, data.speed];
//         return updated.slice(-50);
//       });

//     };

//     ws.onerror = (error) => {
//       console.log("WebSocket error:", error);
//     };

//   }, []);

//   const chartData = {
//     labels: history.map((_, i) => i),
//     datasets: [
//       {
//         label: "Speed",
//         data: history
//       }
//     ]
//   };

//   return (
//     <div style={{textAlign:"center", padding:"40px"}}>

//       <h1>🚗 Speedometer Dashboard</h1>

//       <h2 style={{color:"blue"}}>{speed} km/h</h2>

//       <div style={{width:"600px", margin:"auto"}}>
//         <Line data={chartData}/>
//       </div>

//     </div>
//   );
// }

// export default App;



import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";

function App() {

  const [speed,setSpeed] = useState(0);
  const [history,setHistory] = useState([]);
  const [showHistory,setShowHistory] = useState(false);

  useEffect(()=>{

    const ws = new WebSocket("ws://127.0.0.1:8000/ws");

    ws.onmessage = (event)=>{
      const data = JSON.parse(event.data);

      setSpeed(data.speed);

      setHistory(prev=>{
        const updated = [...prev,data.speed];
        return updated.slice(-50);
      });

    };

  },[]);

  // fetch history from backend
  const loadHistory = async () => {

    const res = await fetch("http://127.0.0.1:8000/speed/history");
    const data = await res.json();

    const speeds = data.map(d => d.speed);

    setHistory(speeds.reverse());
    setShowHistory(true);
  };

  const chartData = {
    labels: history.map((_,i)=>i),
    datasets:[{
      label:"Speed",
      data:history
    }]
  };

  return (
    <div style={{textAlign:"center",padding:"30px", marginLeft:"10%"}}>

      <h1>🚗 Speedometer Dashboard</h1>

      <h2 style={{color:"blue"}}>{speed} km/h</h2>

      <button
        onClick={loadHistory}
        style={{
          padding:"10px 20px",
          fontSize:"16px",
          marginBottom:"20px"
        }}
      >
        Show History
      </button>

      {showHistory && (
        <div style={{width:"700px",margin:"auto"}}>
          <Line data={chartData}/>
        </div>
      )}

    </div>
  );
}

export default App;