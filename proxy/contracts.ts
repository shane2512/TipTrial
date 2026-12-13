export type Timeframe = 'minute' | 'hour' | 'day';
export type Candle = [timestamp: number, open: number, high: number, low: number, close: number, volume: number];

export interface TokenData {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  pools: { address: string; reserveUsd: number }[];
}

export interface CandleData {
  candles: Candle[];
}

export interface SellQuote {
  outAmount: string;
  quotedAt: string;
}
