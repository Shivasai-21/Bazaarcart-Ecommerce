const amqp = require("amqplib");
const express = require("express");

const app = express();
app.get("/health", (_req,res)=>res.json({status:"UP",service:"notification-service"}));
app.listen(process.env.PORT || 8085, ()=>console.log("notification health endpoint listening"));

async function start() {
  const url = process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672";
  const connection = await amqp.connect(url);
  const channel = await connection.createChannel();
  await channel.assertExchange("bazaarcart.orders","direct",{durable:true});
  await channel.assertQueue("order.confirmed",{durable:true});
  await channel.bindQueue("order.confirmed","bazaarcart.orders","order.confirmed");
  channel.prefetch(10);
  console.log("Waiting for order.confirmed events");
  channel.consume("order.confirmed", async msg => {
    if (!msg) return;
    try {
      const event = JSON.parse(msg.content.toString());
      console.log(JSON.stringify({level:"info",message:"Order notification processed",event}));
      // Real email/SMS provider integration is intentionally not configured in this learning project.
      channel.ack(msg);
    } catch (error) {
      console.error("Invalid event; rejecting without requeue", error);
      channel.nack(msg,false,false);
    }
  });
}
start().catch(error=>{console.error("RabbitMQ consumer failed",error);process.exit(1);});
