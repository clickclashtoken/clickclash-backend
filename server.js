import express from "express";
import cors from "cors";
import WebSocket from "ws";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const HELIUS_KEY = process.env.HELIUS_KEY;

let buys = [];

app.get("/api/buys", (req,res)=>{
  res.json(buys.slice(-25));
});

const ws = new WebSocket(`wss://mainnet.helius-rpc.com/?api-key=${HELIUS_KEY}`);

ws.on("open", () => {
  console.log("connected");

  ws.send(JSON.stringify({
    jsonrpc:"2.0",
    id:1,
    method:"logsSubscribe",
    params:[
      "all",
      { commitment:"processed" }
    ]
  }));
});

ws.on("message",(msg)=>{
  try{
    const data = JSON.parse(msg);
    const logs = data?.params?.result?.value?.logs;

    if(!logs) return;

    // SIMPLE SIGNAL (we refine later)
    if(logs.join(" ").includes("swap") || logs.join(" ").includes("transfer")){
      buys.push({
        wallet:"unknown",
        amount: Math.random()*5
      });
    }

  }catch(e){}
});

app.listen(PORT, ()=>console.log("running"));