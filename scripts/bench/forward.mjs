// Inside the network-less agent container: a loopback port backed by the mounted model socket.
import net from "node:net";
net.createServer(client => {
  const upstream = net.connect("/sock/model.sock");
  client.pipe(upstream).pipe(client);
  client.on("error", () => upstream.destroy());
  upstream.on("error", () => client.destroy());
}).listen(8080, "127.0.0.1");
