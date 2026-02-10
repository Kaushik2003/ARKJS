import { CardDesigner } from '@/components/CardDesigner';
import { ActionChat } from '@/components/ActionChat';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24 bg-gray-950 text-white">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <p>ArkJS Card Designer Demo</p>
      </div>

      <div className="my-10 w-full flex justify-center">
        <CardDesigner />
      </div>

      <ActionChat />
    </main>
  );
}
