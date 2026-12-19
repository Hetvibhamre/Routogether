import { Request } from 'express';
import { ParamsDictionary } from 'express-serve-static-core';

export interface AuthUser {
  id: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'OPS_MANAGER';
  fullName: string;
}

export interface AuthenticatedRequest<
  P = Record<string, string>,
  ResBody = any,
  ReqBody = any,
  ReqQuery = any
> extends Request<P, ResBody, ReqBody, ReqQuery> {
  user?: AuthUser;
}

export type TravelTransportMode = 'FLIGHT' | 'TRAIN' | 'BUS' | 'PRIVATE_CHARTER' | 'MULTI_MODAL';

export type GroupStatus = 
  | 'CREATED'
  | 'COLLECTING'
  | 'THRESHOLD_REACHED'
  | 'NEGOTIATION_INITIATED'
  | 'QUOTE_RECEIVED'
  | 'OFFER_SENT'
  | 'BOOKING_IN_PROGRESS'
  | 'CONFIRMED'
  | 'CLOSED'
  | 'CANCELLED';

export type PassengerStage = 'INTERESTED' | 'COMMITTED' | 'CONFIRMED';

