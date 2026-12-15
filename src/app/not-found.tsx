import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-[100svh] place-items-center px-5">
      <div className="text-center">
        <p className="font-mono text-sm text-warn">HTTP/1.1 404 Not Found</p>
        <h1 className="mt-4 text-5xl font-bold">This route isn&apos;t in the gateway.</h1>
        <p className="mt-4 text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <ButtonLink href="/" className="mt-8">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back home
        </ButtonLink>
      </div>
    </main>
  );
}
