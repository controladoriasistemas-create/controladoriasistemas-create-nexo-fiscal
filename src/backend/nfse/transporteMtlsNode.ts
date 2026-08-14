import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { TransporteCertificado } from './types';

export class TransporteMtlsNode implements TransporteCertificado {
  private readonly pfx: Buffer;
  constructor(caminhoPfx: string, private readonly senha: string) {
    this.pfx = readFileSync(caminhoPfx);
  }

  private requisitar(url: string, method: 'GET' | 'POST', body?: string, headers: Record<string, string> = {}): Promise<string> {
    return new Promise((resolve, reject) => {
      const req = request(url, {
        method, pfx: this.pfx, passphrase: this.senha, minVersion: 'TLSv1.2',
        headers: { Accept: 'application/json, application/xml, text/xml', ...headers },
      }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        res.on('end', () => {
          const response = Buffer.concat(chunks).toString('utf8');
          if ((res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300) resolve(response);
          else reject(new Error(`API NFS-e respondeu HTTP ${res.statusCode}: ${response.slice(0, 500)}`));
        });
      });
      req.on('error', reject);
      req.setTimeout(60_000, () => req.destroy(new Error('Tempo limite excedido na API NFS-e.')));
      if (body) req.write(body);
      req.end();
    });
  }

  async getJson<T>(endpoint: string): Promise<T> {
    const response = await this.requisitar(endpoint, 'GET');
    return JSON.parse(response) as T;
  }

  postSoap(endpoint: string, soapAction: string, envelope: string): Promise<string> {
    return this.requisitar(endpoint, 'POST', envelope, {
      'Content-Type': 'text/xml; charset=utf-8', SOAPAction: soapAction,
      'Content-Length': String(Buffer.byteLength(envelope)),
    });
  }
}
