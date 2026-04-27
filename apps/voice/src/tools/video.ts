import { z } from 'zod';
import { activity, evtError, evtExportReady, evtVideoUpdated } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const videoInputSchema = z.object({
  prompt: z.string().min(1).optional(),
  duration: z.enum(['4', '5', '6', '7', '8', '9', '10']).default('5'),
  aspectRatio: z.enum(['16:9', '9:16', '1:1', '4:3', '3:4', '21:9']).default('16:9'),
  resolution: z.enum(['480p', '720p', '1080p']).default('720p')
});

export const generateVideoMomentTool: StoryTool<typeof videoInputSchema, null> = {
  name: 'generate_video_moment',
  description: 'Submit a real Seedance video moment for the current generated scene.',
  mode: 'background',
  inputSchema: videoInputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Video');
    if (!ctx.video) {
      const message = 'VIDEO_PROVIDER=seedance is not configured.';
      ctx.emit(act.fail(message));
      ctx.emit(evtError('video_provider_missing', message, true));
      return null;
    }

    const world = ctx.canon.getWorld();
    const scene = ctx.canon.getScene();
    const panels = ctx.canon.getPanels();
    if (!world || !scene) {
      const message = 'Trailer generation requires a real generated world and scene first.';
      ctx.emit(act.fail(message));
      ctx.emit(evtError('video_context_missing', message, true));
      return null;
    }

    const prompt = input.prompt?.trim() || buildTrailerPrompt(world.title, world.logline, scene.title, scene.summary, panels);
    ctx.emit(act.start(`Submitting Seedance trailer for "${scene.title}".`));

    const job = await ctx.video.submitVideo(prompt, {
      duration: input.duration,
      aspectRatio: input.aspectRatio,
      resolution: input.resolution,
      endUserId: ctx.sessionId
    });
    ctx.emit(evtVideoUpdated(job));
    ctx.emit(
      evtExportReady(`trailer_${job.id}`, {
        type: 'video',
        status: job.status,
        provider: job.provider,
        model: job.model,
        requestId: job.requestId,
        prompt: job.prompt
      })
    );

    if (job.status === 'failed') {
      ctx.emit(act.fail(job.error ?? 'Seedance video submission failed.'));
      return null;
    }

    void ctx.video
      .waitForVideo(job)
      .then((finalJob) => {
        ctx.emit(evtVideoUpdated(finalJob));
        ctx.emit(
          evtExportReady(
            `trailer_${finalJob.id}`,
            {
              type: 'video',
              status: finalJob.status,
              provider: finalJob.provider,
              model: finalJob.model,
              requestId: finalJob.requestId,
              prompt: finalJob.prompt,
              error: finalJob.error
            },
            finalJob.videoUrl
          )
        );
        if (finalJob.status === 'ready') {
          ctx.emit(act.complete('Seedance trailer is ready.'));
        } else {
          ctx.emit(act.fail(finalJob.error ?? `Seedance trailer ${finalJob.status}.`));
        }
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : String(err);
        ctx.emit(act.fail(`Seedance trailer failed: ${message}`));
        ctx.emit(evtError('video_generation_failed', message, true));
      });

    return null;
  }
};

function buildTrailerPrompt(
  worldTitle: string,
  worldLogline: string,
  sceneTitle: string,
  sceneSummary: string,
  panels: { prompt?: string; caption?: string; cameraAngle?: string; mood?: string }[]
) {
  const panelBeats = panels
    .slice(0, 4)
    .map((panel, index) => {
      const text = panel.caption || panel.prompt || `panel ${index + 1}`;
      return `${index + 1}. ${text}`;
    })
    .join('\n');
  return [
    `Cinematic anime/manhwa trailer shot for "${worldTitle}".`,
    worldLogline,
    `Scene: ${sceneTitle}. ${sceneSummary}`,
    panelBeats ? `Use these generated panel beats:\n${panelBeats}` : '',
    'Dynamic camera, atmospheric lighting, expressive character motion, polished cinematic composition.'
  ]
    .filter(Boolean)
    .join('\n');
}
