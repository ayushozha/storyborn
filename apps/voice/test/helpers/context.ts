import { MockImageProvider } from '@storyborn/providers';
import type { ServerEvent } from '@storyborn/shared';
import { CanonStore } from '../../src/canon/store.js';
import type { ToolContext } from '../../src/tools/runtime.js';
import { MockLlmProvider } from './mockLlm.js';

export interface TestContext {
  ctx: ToolContext;
  llm: MockLlmProvider;
  image: MockImageProvider;
  imageEdit: MockImageProvider;
  canon: CanonStore;
  events: ServerEvent[];
}

export function makeTestContext(): TestContext {
  const events: ServerEvent[] = [];
  const llm = new MockLlmProvider();
  const image = new MockImageProvider();
  const imageEdit = new MockImageProvider();
  const canon = new CanonStore();
  const ctx: ToolContext = {
    sessionId: 'sess_test',
    llm,
    image,
    imageEdit,
    canon,
    emit: (event) => {
      events.push(event);
    }
  };
  return { ctx, llm, image, imageEdit, canon, events };
}
