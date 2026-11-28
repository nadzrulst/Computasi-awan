import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VpsPackageFormField } from "./vps-package-form-field";
import type {
  VpsBandwidth,
  VpsLocation,
  VpsOperatingSystem,
  VpsPackageFormState,
  UpdateVpsFormValue,
} from "./vps-package-form-types";

export function VpsPackageNetworkFields({
  values,
  updateValue,
}: {
  values: VpsPackageFormState;
  updateValue: UpdateVpsFormValue;
}) {
  return (
    <>
      <VpsPackageFormField label="Port Speed Bandwidth" required>
        <Select
          onValueChange={(value) => {
            if (isBandwidth(value)) updateValue("bandwidth", value);
          }}
          value={values.bandwidth}
        >
          <SelectTrigger aria-label="Kecepatan port" className="w-full">
            <SelectValue>{getBandwidthLabel(values.bandwidth)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="100 Mbps">100 Mbps Shared</SelectItem>
            <SelectItem value="200 Mbps">200 Mbps Shared</SelectItem>
            <SelectItem value="1 Gbps">1 Gbps High Speed Port</SelectItem>
            <SelectItem value="2.5 Gbps">2.5 Gbps Dedicated Port</SelectItem>
          </SelectContent>
        </Select>
      </VpsPackageFormField>
      <VpsPackageFormField label="Sistem Operasi Bawaan" required>
        <Select
          onValueChange={(value) => {
            if (isOperatingSystem(value)) updateValue("operatingSystem", value);
          }}
          value={values.operatingSystem}
        >
          <SelectTrigger aria-label="Sistem operasi" className="w-full">
            <SelectValue>{getOperatingSystemLabel(values.operatingSystem)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Windows Server 2022 Datacenter">
              Windows Server 2022 Datacenter Edition
            </SelectItem>
            <SelectItem value="Windows Server 2019 Datacenter">
              Windows Server 2019 Datacenter Edition
            </SelectItem>
            <SelectItem value="Windows 11 Pro Enterprise">Windows 11 Pro Enterprise</SelectItem>
            <SelectItem value="Windows 10 Pro 64-bit">Windows 10 Pro 64-bit</SelectItem>
          </SelectContent>
        </Select>
      </VpsPackageFormField>
      <VpsPackageFormField label="Lokasi Datacenter / Node" required>
        <Select
          onValueChange={(value) => {
            if (isLocation(value)) updateValue("location", value);
          }}
          value={values.location}
        >
          <SelectTrigger aria-label="Lokasi server" className="w-full">
            <SelectValue>{getLocationLabel(values.location)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Jakarta, ID">IDC Cyber 1 Kuningan, Jakarta (ID)</SelectItem>
            <SelectItem value="Singapore, SG">Equinix SG1 (Singapore)</SelectItem>
            <SelectItem value="Surabaya, ID">Telkom Landmark Tower Surabaya (ID)</SelectItem>
          </SelectContent>
        </Select>
      </VpsPackageFormField>
      <VpsPackageFormField label="Alokasi IPv4 Public" required>
        <Select
          onValueChange={(value) => {
            if (isPublicIpAllocation(value)) updateValue("publicIpAllocation", value);
          }}
          value={values.publicIpAllocation}
        >
          <SelectTrigger aria-label="Alokasi IPv4 Public" className="w-full">
            <SelectValue>{getPublicIpAllocationLabel(values.publicIpAllocation)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ipv4-dedicated">1x IPv4 Public Dedicated</SelectItem>
            <SelectItem value="ipv4-shared">IPv4 Port NAT / Shared Port</SelectItem>
          </SelectContent>
        </Select>
      </VpsPackageFormField>
    </>
  );
}

function isBandwidth(value: string | null): value is VpsBandwidth {
  return value === "100 Mbps" || value === "200 Mbps" || value === "1 Gbps" || value === "2.5 Gbps";
}

function isOperatingSystem(value: string | null): value is VpsOperatingSystem {
  return (
    value === "Windows Server 2022 Datacenter" ||
    value === "Windows Server 2019 Datacenter" ||
    value === "Windows 11 Pro Enterprise" ||
    value === "Windows 10 Pro 64-bit"
  );
}

function isLocation(value: string | null): value is VpsLocation {
  return value === "Jakarta, ID" || value === "Surabaya, ID" || value === "Singapore, SG";
}

function isPublicIpAllocation(
  value: string | null,
): value is VpsPackageFormState["publicIpAllocation"] {
  return value === "ipv4-dedicated" || value === "ipv4-shared";
}

function getBandwidthLabel(value: VpsBandwidth) {
  if (value === "1 Gbps") return "1 Gbps High Speed Port";
  if (value === "2.5 Gbps") return "2.5 Gbps Dedicated Port";
  return `${value} Shared`;
}

function getOperatingSystemLabel(value: VpsOperatingSystem) {
  return value.includes("Datacenter") ? `${value} Edition` : value;
}

function getLocationLabel(value: VpsLocation) {
  if (value === "Jakarta, ID") return "IDC Cyber 1 Kuningan, Jakarta (ID)";
  if (value === "Singapore, SG") return "Equinix SG1 (Singapore)";
  return "Telkom Landmark Tower Surabaya (ID)";
}

function getPublicIpAllocationLabel(value: VpsPackageFormState["publicIpAllocation"]) {
  return value === "ipv4-dedicated" ? "1x IPv4 Public Dedicated" : "IPv4 Port NAT / Shared Port";
}
