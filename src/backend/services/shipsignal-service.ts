import { AdapterContext, ShipSignalAdapter } from '../../shared/schemas';
import { LiveAdapter } from './live-adapter';
import { MockAdapter } from './mock-adapter';
import { ReplayAdapter } from './replay-adapter';

export class ShipSignalService {
  createAdapter(ctx: AdapterContext): ShipSignalAdapter {
    switch (ctx.mode) {
      case 'mock':
        return new MockAdapter();
      case 'replay':
        return new ReplayAdapter();
      case 'live':
        return new LiveAdapter(ctx);
    }
  }
}

export const shipSignalService = new ShipSignalService();
