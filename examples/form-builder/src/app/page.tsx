import { FormBuilder } from '@/components/FormBuilder';
import { ActionChat } from '@/components/ActionChat';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 md:p-24 bg-gray-950 text-white">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-8">
        <p className="text-2xl font-bold">ArkJS Dynamic Form Builder</p>
        <p className="text-gray-400">Powered by ArkJS & Next.js</p>
      </div>

      <div className="w-full flex justify-center mb-20">
        <FormBuilder />
      </div>

      <ActionChat />
    </main>
  );
}
