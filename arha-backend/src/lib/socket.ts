import { Server } from "socket.io";

let io: Server;

export const initSocket = (server: any) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("queue:join", (doctorId: string) => {
      socket.join(doctorId);
    });
  });

  return io;
};

export const getIO = () => io;