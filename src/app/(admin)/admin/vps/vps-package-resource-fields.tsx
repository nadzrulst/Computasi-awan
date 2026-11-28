import { VpsPackageComputeFields } from "./vps-package-compute-fields";
import { VpsPackageNetworkFields } from "./vps-package-network-fields";
import type { VpsPackageFormState, UpdateVpsFormValue } from "./vps-package-form-types";

export function VpsPackageResourceFields({
  values,
  updateValue,
}: {
  values: VpsPackageFormState;
  updateValue: UpdateVpsFormValue;
}) {
  return (
    <>
      <VpsPackageComputeFields updateValue={updateValue} values={values} />
      <VpsPackageNetworkFields updateValue={updateValue} values={values} />
    </>
  );
}
