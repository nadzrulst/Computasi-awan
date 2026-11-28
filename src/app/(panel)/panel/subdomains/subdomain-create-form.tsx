"use client";

import { useState } from "react";
import { Folder, Network, Plus } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { computeSubdomainRoot, SUBDOMAIN_PARENT_DOMAINS } from "./subdomain-utils";

interface SubdomainCreateFormProps {
  onCreate: (payload: { prefix: string; parentDomain: string; documentRoot: string }) => void;
}

export function SubdomainCreateForm({ onCreate }: SubdomainCreateFormProps) {
  const [prefix, setPrefix] = useState("blog");
  const [parentDomain, setParentDomain] = useState<string>(SUBDOMAIN_PARENT_DOMAINS[0]);
  const [documentRoot, setDocumentRoot] = useState(
    computeSubdomainRoot("blog", SUBDOMAIN_PARENT_DOMAINS[0]),
  );
  const [isCustomRoot, setIsCustomRoot] = useState(false);

  function handlePrefixChange(nextPrefix: string) {
    setPrefix(nextPrefix);
    if (!isCustomRoot) {
      setDocumentRoot(computeSubdomainRoot(nextPrefix, parentDomain));
    }
  }

  function handleParentDomainChange(nextDomain: string | null) {
    if (!nextDomain) return;
    setParentDomain(nextDomain);
    if (!isCustomRoot) {
      setDocumentRoot(computeSubdomainRoot(prefix, nextDomain));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanPrefix = prefix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");
    if (!cleanPrefix) return;

    const cleanRoot = documentRoot.trim() || computeSubdomainRoot(cleanPrefix, parentDomain);
    onCreate({
      prefix: cleanPrefix,
      parentDomain,
      documentRoot: cleanRoot.startsWith("/") ? cleanRoot : `/${cleanRoot}`,
    });
    setPrefix("");
    setIsCustomRoot(false);
    setDocumentRoot(computeSubdomainRoot("", parentDomain));
  }

  return (
    <Card className="p-6">
      <div className="mb-1 flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50">
          <Network className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Buat Subdomain</h2>
          <p className="text-xs text-slate-500">
            Tentukan awalan subdomain, domain induk, dan direktori root.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 items-end gap-4 md:grid-cols-12"
      >
        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label htmlFor="subdomain-prefix" className="text-xs font-medium text-slate-700">
            Subdomain
          </label>
          <Input
            id="subdomain-prefix"
            value={prefix}
            onChange={(e) => handlePrefixChange(e.target.value)}
            placeholder="contoh: blog"
            className="h-9 bg-slate-50 focus-visible:bg-white"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label className="text-xs font-medium text-slate-700">Domain Induk</label>
          <Select value={parentDomain} onValueChange={handleParentDomainChange}>
            <SelectTrigger className="h-9 w-full bg-slate-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUBDOMAIN_PARENT_DOMAINS.map((dom) => (
                <SelectItem key={dom} value={dom}>
                  {dom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-4">
          <div className="flex items-center justify-between">
            <label htmlFor="document-root" className="text-xs font-medium text-slate-700">
              Document Root
            </label>
            <span className="text-[11px] font-medium text-slate-400">
              {isCustomRoot ? "Kustom" : "Otomatis"}
            </span>
          </div>
          <div className="relative flex items-center">
            <Folder className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <Input
              id="document-root"
              value={documentRoot}
              onChange={(e) => {
                setIsCustomRoot(true);
                setDocumentRoot(e.target.value);
              }}
              className="h-9 bg-slate-50 pl-9 font-mono text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <Btn type="submit" disabled={!prefix.trim()} className="h-9 w-full justify-center">
            <Plus className="h-4 w-4" />
            <span>Buat</span>
          </Btn>
        </div>
      </form>
    </Card>
  );
}
