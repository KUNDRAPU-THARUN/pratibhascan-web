import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AthleteDashboardData } from '../athlete/athleteService';
import {
  generateDigitalCertificate,
  validateVaultFile,
  type DigitalCertificateRecord,
  type VaultDocumentCategory,
  type VaultDocumentRecord,
} from './vaultEngine';
import { Award, Download, FileText, FolderLock, ShieldCheck, Trash2 } from 'lucide-react';

interface AthleteVaultCardProps {
  athlete: AthleteDashboardData;
  isPreview?: boolean;
}

export function AthleteVaultCard({ athlete, isPreview = false }: AthleteVaultCardProps) {
  const [documents, setDocuments] = useState<VaultDocumentRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<VaultDocumentCategory>('assessment_certificate');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<DigitalCertificateRecord[]>([]);
  const [certNotice, setCertNotice] = useState<string | null>(null);

  const verifiedSessions = athlete.assessmentSessions.filter((s) => s.verified);

  const handleFileSelect = (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    const check = validateVaultFile(file);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }

    setDocuments((prev) => [
      {
        id: `vault-${Date.now()}`,
        athleteId: athlete.id,
        title: file.name.replace(/\.[^.]+$/, ''),
        category: selectedCategory,
        fileName: file.name,
        mimeType: file.type,
        fileSizeBytes: file.size,
        uploadedAt: new Date().toISOString().slice(0, 10),
        storageStatus: 'local_staged',
      },
      ...prev,
    ]);
  };

  const handleIssueCertificate = async () => {
    setCertNotice(null);
    const targetSession = verifiedSessions[0];
    if (!targetSession) {
      setCertNotice('No verified assessment session available to issue a certificate.');
      return;
    }

    const res = await generateDigitalCertificate({
      athleteId: athlete.id,
      athleteName: athlete.fullName,
      primarySport: athlete.primarySport,
      sessionId: targetSession.id,
      sessionDate: targetSession.date,
      verified: targetSession.verified,
      evaluatorName: targetSession.evaluatorName,
      organizationName: targetSession.organizationName,
      summaryMetrics: targetSession.results.map(
        (r) => `${r.protocolTitle}: ${r.bestScore ?? '—'} ${r.unit}`
      ),
    });

    if (res.error || !res.certificate) {
      setCertNotice(res.error ?? 'Unable to issue certificate.');
      return;
    }

    setCertificates((prev) => {
      if (prev.some((c) => c.certificateCode === res.certificate!.certificateCode)) {
        return prev;
      }
      return [res.certificate!, ...prev];
    });
  };

  const handleDownloadCertificate = (cert: DigitalCertificateRecord) => {
    const blob = new Blob([JSON.stringify(cert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateCode}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="athlete-vault" className="pt-2">
      <Card className="border-navy-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-navy-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-navy-900 flex items-center gap-1.5">
              <FolderLock className="h-4 w-4 text-amber-500" /> The Vault &amp; Digital Certificates
            </h3>
            <p className="text-xs text-navy-500">
              Private document staging (PDF/images up to 5 MB) &amp; SHA-256 fingerprinted assessment certificates.
            </p>
          </div>
          <Badge variant="default" className="text-[10px]">
            {isPreview ? 'Demo Staging Mode' : 'Private Owner Access'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* Vault Document Staging */}
          <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-3">
            <p className="font-bold text-navy-900 flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-primary-600" /> Document Vault ({documents.length})
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as VaultDocumentCategory)}
                aria-label="Vault document category"
                className="rounded-lg border border-navy-200 bg-white px-2.5 py-1.5 text-xs text-navy-900"
              >
                <option value="assessment_certificate">Assessment Certificate</option>
                <option value="identity_proof">Identity / Birth Proof</option>
                <option value="medical_clearance">Medical Clearance</option>
                <option value="federation_id">Federation / School ID</option>
                <option value="competition_record">Competition Record</option>
              </select>
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                aria-label="Upload document to The Vault"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
                className="text-[11px] text-navy-700"
              />
            </div>

            {uploadError && (
              <p className="text-[11px] text-red-600 font-medium">{uploadError}</p>
            )}

            {documents.length === 0 ? (
              <p className="text-[11px] text-navy-500">
                No documents staged yet. Validated files stay in private browser memory until Storage RLS is enabled.
              </p>
            ) : (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-lg bg-white border border-navy-200 p-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">{doc.fileName}</p>
                      <p className="text-[10px] text-navy-500">
                        {doc.category} • {Math.round(doc.fileSizeBytes / 1024)} KB • {doc.uploadedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDocuments((prev) => prev.filter((d) => d.id !== doc.id))}
                      aria-label={`Remove ${doc.fileName}`}
                      className="p-1 text-navy-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Digital Certificates */}
          <div className="rounded-xl border border-navy-200 bg-navy-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-navy-900 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-emerald-600" /> Verified Digital Certificates
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={handleIssueCertificate}
                className="text-[11px] h-7"
              >
                Generate Verified Record
              </Button>
            </div>

            {certNotice && (
              <p className="text-[11px] text-amber-700 font-medium">{certNotice}</p>
            )}

            {certificates.length === 0 ? (
              <p className="text-[11px] text-navy-500">
                {verifiedSessions.length > 0
                  ? `${verifiedSessions.length} organisation-verified session(s) eligible for SHA-256 certificate generation.`
                  : 'Complete an organisation-verified assessment session to generate a certificate.'}
              </p>
            ) : (
              <div className="space-y-2">
                {certificates.map((cert) => (
                  <div
                    key={cert.certificateCode}
                    className="rounded-lg bg-white border border-emerald-200 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-emerald-800">
                        {cert.certificateCode}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadCertificate(cert)}
                        className="text-[10px] h-6 px-2"
                      >
                        <Download className="h-3 w-3 mr-1" /> Export
                      </Button>
                    </div>
                    <p className="text-[11px] text-navy-700">
                      {cert.issuingOrganisation} • Verified by {cert.verifiedBy} ({cert.sessionDate})
                    </p>
                    <p className="font-mono text-[10px] text-navy-500 break-all">
                      SHA-256: {cert.integritySha256}
                    </p>
                    <p className="text-[10px] text-navy-500 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-emerald-600 shrink-0" />
                      {cert.disclaimer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </section>
  );
}
