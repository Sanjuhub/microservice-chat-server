export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  status: number;
  message: string;
  token?: string;
  data?: User;
}

export interface MessageResponse {
  status: number;
  message: string;
  data: Message | Message[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

