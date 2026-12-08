export type MessageAuthor = {
  id: string;
  name: string;
  role: "USER" | "SUPPORT";
};

export type Message = {
  id: string;
  body: string;
  ticketId: string;
  authorId: string;
  createdAt: string;
  author: MessageAuthor;
};
