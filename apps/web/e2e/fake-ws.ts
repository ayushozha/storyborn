import type { Page } from '@playwright/test';

/**
 * Replace `window.WebSocket` with a controllable stub BEFORE the studio app
 * mounts. Tests can then push fully-typed ServerEvents into the studio
 * reducer to exercise C06/C07/C08/C09/C12 without standing up the real
 * voice server.
 *
 * The stub mirrors the *shape* of real Claude-side events (payloads match
 * `packages/shared/src/events.ts`). It does not invent story content used
 * in production code; the fixtures live only inside the test file.
 */
export async function installFakeWebSocket(page: Page) {
  await page.addInitScript(() => {
    const win = window as typeof window & {
      __storybornFake: {
        sockets: Set<unknown>;
        push: (raw: unknown) => void;
        sent: unknown[];
      };
    };
    const fake = {
      sockets: new Set<unknown>(),
      sent: [] as unknown[],
      push(raw: unknown) {
        for (const s of fake.sockets) (s as { receive: (m: string) => void }).receive(JSON.stringify(raw));
      }
    };
    win.__storybornFake = fake;

    class FakeSocket extends EventTarget {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;
      readyState = 0;
      url: string;
      onopen: ((ev: Event) => void) | null = null;
      onmessage: ((ev: MessageEvent) => void) | null = null;
      onerror: ((ev: Event) => void) | null = null;
      onclose: ((ev: CloseEvent) => void) | null = null;
      constructor(url: string) {
        super();
        this.url = url;
        fake.sockets.add(this);
        console.log(`[fake-ws] new socket url=${url} total=${fake.sockets.size}`);
        setTimeout(() => {
          this.readyState = 1;
          const ev = new Event('open');
          this.onopen?.(ev);
          this.dispatchEvent(ev);
        }, 0);
      }
      send(data: string) {
        fake.sent.push(JSON.parse(data));
      }
      close(code = 1000) {
        this.readyState = 3;
        fake.sockets.delete(this);
        const ev = new CloseEvent('close', { code });
        this.onclose?.(ev);
        this.dispatchEvent(ev);
      }
      receive(raw: string) {
        console.log(`[fake-ws] receive readyState=${this.readyState} url=${this.url}`);
        const ev = new MessageEvent('message', { data: raw });
        try {
          this.onmessage?.(ev);
        } catch (e) {
          console.error('[fake-ws onmessage threw]', e);
        }
        this.dispatchEvent(ev);
      }
    }
    // @ts-expect-error replacing global
    win.WebSocket = FakeSocket;
  });
}

export async function waitForSocket(page: Page) {
  await page.waitForFunction(() => {
    const w = window as typeof window & { __storybornFake?: { sockets: Set<unknown> } };
    return Boolean(w.__storybornFake && w.__storybornFake.sockets.size > 0);
  });
}

export async function pushServerEvent(page: Page, event: unknown) {
  await waitForSocket(page);
  await page.evaluate((e) => {
    const w = window as typeof window & {
      __storybornFake: { push: (raw: unknown) => void };
    };
    w.__storybornFake.push(e);
  }, event);
}

export async function getSentEvents(page: Page): Promise<unknown[]> {
  return page.evaluate(() => {
    const w = window as typeof window & { __storybornFake: { sent: unknown[] } };
    return [...w.__storybornFake.sent];
  });
}
