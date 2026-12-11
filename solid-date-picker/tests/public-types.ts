// Type-level checks (run by `tsc --noEmit -p tests`): public prop types accept
// the documented usage.
import type { TimePickerProps, TimeValue } from "../src/interface/general";

const value = (): TimeValue => ({ label: "", value: { hour: 9 } });
export const timePickerProps: TimePickerProps = {
  value,
  setValue: () => {},
  variant: "columns",
  placeholder: "Pick a time",
};
