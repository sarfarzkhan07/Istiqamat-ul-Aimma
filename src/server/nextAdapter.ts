import { NextRequest, NextResponse } from 'next/server';
import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { ENV } from './config/env.js';
import { IncomingMessage, ServerResponse } from 'http';
import { Socket } from 'net';
import { Readable } from 'stream';

let isDbInitialized = false;

async function ensureDbConnected() {
  if (isDbInitialized) return;
  try {
    await connectDatabase(ENV.MONGODB_URI);
    isDbInitialized = true;
  } catch (err) {
    // Database running in fallback mode if mongodb is not started locally
    console.warn('[Islamic Prayer Backend] Running in cached / stateless mode');
    isDbInitialized = true;
  }
}

export async function handleNextApiRequest(req: NextRequest): Promise<NextResponse> {
  await ensureDbConnected();

  const url = new URL(req.url);
  const pathWithQuery = url.pathname + url.search;

  // Read request body if present
  let bodyBuffer: Buffer | null = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try {
      const arrayBuf = await req.arrayBuffer();
      if (arrayBuf && arrayBuf.byteLength > 0) {
        bodyBuffer = Buffer.from(arrayBuf);
      }
    } catch {
      bodyBuffer = null;
    }
  }

  return new Promise<NextResponse>((resolve) => {
    const socket = new Socket();
    const reqStream = new Readable({
      read() {
        if (bodyBuffer) {
          this.push(bodyBuffer);
        }
        this.push(null);
      },
    });

    const nodeReq = Object.assign(reqStream, {
      url: pathWithQuery,
      method: req.method,
      headers: Object.fromEntries(req.headers.entries()),
      rawHeaders: Array.from(req.headers.entries()).flat(),
      socket,
      connection: socket,
      httpVersion: '1.1',
      httpVersionMajor: 1,
      httpVersionMinor: 1,
      complete: true,
    }) as unknown as IncomingMessage;

    const resChunks: Buffer[] = [];
    let responseHeaders: Record<string, string | string[]> = {};
    let statusCode = 200;

    const nodeRes = new ServerResponse(nodeReq);

    nodeRes.setHeader = (name: string, value: string | number | readonly string[]) => {
      responseHeaders[name.toLowerCase()] = Array.isArray(value) ? value : String(value);
      return nodeRes;
    };

    nodeRes.getHeader = (name: string) => {
      return responseHeaders[name.toLowerCase()];
    };

    nodeRes.getHeaders = () => {
      return { ...responseHeaders };
    };

    nodeRes.hasHeader = (name: string) => {
      return name.toLowerCase() in responseHeaders;
    };

    nodeRes.removeHeader = (name: string) => {
      delete responseHeaders[name.toLowerCase()];
    };

    nodeRes.writeHead = (status: number, headersOrReason?: any, headersObj?: any) => {
      statusCode = status;
      const headers = typeof headersOrReason === 'object' ? headersOrReason : headersObj;
      if (headers) {
        for (const [key, val] of Object.entries(headers)) {
          if (val !== undefined && val !== null) {
            responseHeaders[key.toLowerCase()] = Array.isArray(val) ? (val as string[]) : String(val);
          }
        }
      }
      return nodeRes;
    };

    nodeRes.write = (chunk: any) => {
      if (chunk) {
        resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      return true;
    };

    nodeRes.end = (chunk?: any) => {
      if (chunk) {
        resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }

      const body = Buffer.concat(resChunks);
      const headers = new Headers();

      for (const [key, val] of Object.entries(responseHeaders)) {
        if (Array.isArray(val)) {
          val.forEach((v) => headers.append(key, v));
        } else if (val) {
          headers.set(key, val);
        }
      }

      if (nodeRes.statusCode && nodeRes.statusCode !== 200) {
        statusCode = nodeRes.statusCode;
      }

      resolve(
        new NextResponse(body.length > 0 ? body : null, {
          status: statusCode,
          headers,
        })
      );
      return nodeRes;
    };

    // Forward to express app
    (app as any).handle(nodeReq, nodeRes);
  });
}
