import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { computeBufferSha256Hex } from '@/features/pose-detection/utils/videoChecksum';
import type { DigitalCertificateRecord } from './vaultEngine';
import { CheckCircle2, FileCheck2, ShieldAlert, ShieldCheck } from 'lucide-react';

export function CertificateVerifyPage() {
  const [jsonInput, setJsonInput] = useState('');
  const [result, setResult] = useState<{
    valid: boolean;
    message: string;
    record?: DigitalCertificateRecord;
    computedSha256?: string;
  } | null>(null);

  const handleVerifyJson = async (rawText: string) => {
    try {
      const parsed = JSON.parse(rawText) as DigitalCertificateRecord;
      if (
        !parsed.certificateCode ||
        !parsed.athleteId ||
        !parsed.sessionId ||
        !parsed.integritySha256
      ) {
        setResult({
          valid: false,
          message: 'JSON is missing required PratibhaScan certificate fields.',
        });
        return;
      }

      const canonicalPayload = JSON.stringify({
        athleteId: parsed.athleteId,
        sessionId: parsed.sessionId,
        sessionDate: parsed.sessionDate,
        organizationName: parsed.issuingOrganisation,
        evaluatorName: parsed.verifiedBy,
        summaryMetrics: parsed.summaryMetrics,
      });

      const encoded = new TextEncoder().encode(canonicalPayload).buffer;
      const computedSha256 = await computeBufferSha256Hex(encoded);
      const matches = computedSha256 === parsed.integritySha256;

      setResult({
        valid: matches,
        message: matches
          ? 'Integrity verified: SHA-256 fingerprint matches the certificate payload.'
          : 'Integrity mismatch: Certificate payload was modified after issuance.',
        record: parsed,
        computedSha256,
      });
    } catch {
      setResult({
        valid: false,
        message: 'Invalid JSON format. Paste or upload a PratibhaScan certificate JSON file.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-white">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#10B981]">
          <FileCheck2 className="h-3.5 w-3.5" />
          <span>Client-Side SHA-256 Certificate Verifier</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Verify PratibhaScan Digital Certificate
        </h1>
        <p className="text-sm text-[#94A3B8]">
          Upload or paste an exported PratibhaScan Digital Certificate JSON to verify its SHA-256 integrity fingerprint locally in your browser without exposing private athlete records.
        </p>
      </div>

      <Card className="border-[#334155] bg-[#111827] p-6 space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="cert-json-input" className="font-semibold text-white">
            Certificate JSON Payload
          </label>
          <input
            type="file"
            accept=".json,application/json"
            aria-label="Upload certificate JSON file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              setJsonInput(text);
              await handleVerifyJson(text);
            }}
            className="text-[11px] text-[#94A3B8]"
          />
        </div>

        <textarea
          id="cert-json-input"
          rows={6}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder='Paste exported PS-CERT-*.json contents here...'
          className="w-full rounded-xl border border-[#334155] bg-[#1E293B] p-3 font-mono text-[11px] text-white placeholder:text-[#94A3B8]"
        />

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleVerifyJson(jsonInput)}
          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
        >
          Verify SHA-256 Integrity
        </Button>

        {result && (
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              result.valid
                ? 'border-[#10B981]/50 bg-[#10B981]/10'
                : 'border-red-500/50 bg-red-500/10'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {result.valid ? (
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-red-400" />
              )}
              <span>{result.message}</span>
            </div>

            {result.record && (
              <div className="space-y-1 text-[11px] text-[#94A3B8]">
                <p>
                  <strong className="text-white">Code:</strong> {result.record.certificateCode} •{' '}
                  <strong className="text-white">Athlete:</strong> {result.record.athleteName}
                </p>
                <p>
                  <strong className="text-white">Issuing Organisation:</strong>{' '}
                  {result.record.issuingOrganisation} ({result.record.sessionDate})
                </p>
                <p className="font-mono text-[10px] break-all">
                  SHA-256: {result.computedSha256}
                </p>
                <Badge variant="default" className="text-[10px] mt-1">
                  <ShieldCheck className="h-3 w-3 mr-1" /> {result.record.disclaimer}
                </Badge>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
