/**
 * Meneruskan permintaan HTTP ke mesin lain. Padanan App\Proxy\ProxyClient.
 * Jauh lebih sederhana dari versi PHP (yang menulis ulang curl/socket HTTP
 * manual) karena Node punya fetch() built-in sejak Node 18 — tidak perlu
 * fallback cURL vs stream_socket_client seperti PHP.
 */
export class ProxyClient {
  async forward(method, url, headers, body, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: ['POST', 'PUT', 'PATCH'].includes(method) ? body : undefined,
        redirect: 'manual',
        signal: controller.signal,
      });

      const responseBody = Buffer.from(await response.arrayBuffer());

      return {
        status: response.status,
        body: responseBody,
        contentType: response.headers.get('content-type'),
      };
    } catch (error) {
      throw new Error(error.message || 'Tujuan tidak menjawab');
    } finally {
      clearTimeout(timer);
    }
  }
}
