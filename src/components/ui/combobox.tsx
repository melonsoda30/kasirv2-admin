import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import { useCallback, useRef, useState } from "react";

type ComboboxOption = {
  value: string;
  label: string;
  badge?: string;
};

function sameOption(item: ComboboxOption, selected: ComboboxOption) {
  return item.value === selected.value;
}

export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  id,
  name,
  placeholder = "Pilih opsi",
  required,
  disabled,
}: {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  const [dialog, setDialog] = useState<HTMLElement | null>(null);
  const actionsRef = useRef<ComboboxPrimitive.Root.Actions>(null);
  const inputGroupRef = useCallback((element: HTMLSpanElement | null) => {
    setDialog(element?.closest<HTMLElement>("dialog, [data-slot=dialog-content]") ?? null);
  }, []);
  const selected = options.find((option) => option.value === value) ?? null;
  const initial = defaultValue === undefined
    ? options[0]
    : options.find((option) => option.value === defaultValue);

  return (
    <ComboboxPrimitive.Root
      actionsRef={actionsRef}
      items={options}
      value={value === undefined ? undefined : selected}
      defaultValue={value === undefined ? initial ?? null : undefined}
      isItemEqualToValue={sameOption}
      onValueChange={(option) => onValueChange?.(option?.value ?? "")}
      name={name}
      required={required}
      disabled={disabled}
    >
      <ComboboxPrimitive.InputGroup
        render={<span ref={inputGroupRef} />}
        data-slot="combobox-input-group"
        onKeyDownCapture={(event) => {
          if (dialog && event.key === "Escape" && !event.nativeEvent.isComposing &&
            event.currentTarget.hasAttribute("data-popup-open")) {
            // Let Escape dismiss the options before closing their parent dialog.
            event.preventDefault();
            actionsRef.current?.close();
          }
        }}
        className="relative inline-flex min-h-9 w-full min-w-0 items-center rounded-lg border border-slate-200 bg-white text-slate-700 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/25 data-disabled:opacity-50"
      >
        <ComboboxPrimitive.Input
          id={id}
          data-slot="combobox-input"
          placeholder={placeholder}
          className="w-0 min-w-0 flex-1 self-stretch rounded-lg bg-transparent py-2 pr-8 pl-4 text-sm outline-none disabled:cursor-not-allowed"
        />
        <ComboboxPrimitive.Trigger
          aria-label="Tampilkan pilihan"
          className="absolute top-1/2 right-1 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </ComboboxPrimitive.Trigger>
      </ComboboxPrimitive.InputGroup>
      <ComboboxPrimitive.Portal container={dialog ?? undefined}>
        <ComboboxPrimitive.Positioner sideOffset={4} className="z-50">
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            className="w-(--anchor-width) max-w-(--available-width) overflow-hidden rounded-lg border border-slate-200 bg-white text-sm text-slate-900 shadow-lg"
          >
            <ComboboxPrimitive.Empty className="px-4 py-2 text-slate-500 empty:p-0">
              Tidak ada pilihan yang cocok.
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List className="max-h-[min(16rem,var(--available-height))] overflow-y-auto p-2 empty:p-0">
              {(option: ComboboxOption) => (
                <ComboboxPrimitive.Item
                  key={option.value}
                  value={option}
                  className="grid cursor-default grid-cols-[minmax(0,1fr)_1rem] items-center gap-2 rounded-md px-2 py-2 outline-none data-highlighted:bg-slate-100"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate">{option.label}</span>
                    {option.badge && (
                      <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-blue-50 px-2 text-xs font-medium text-blue-700">
                        {option.badge}
                      </span>
                    )}
                  </span>
                  <ComboboxPrimitive.ItemIndicator>
                    <Check className="size-4" aria-hidden="true" />
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
}
