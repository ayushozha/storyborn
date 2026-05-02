import { DemoStage } from '@/components/demo/DemoStage';

export const metadata = {
  title: 'Storyborn Stage Demo',
  description: 'Three minute Storyborn stage demo with live events and cached provenance.'
};

export default function DemoPage() {
  return <DemoStage />;
}
