"use client";

import { useCallback, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { useTheme } from "next-themes";
import Select, {
  Props as ReactSelectProps,
  MultiValue,
  SingleValue,
  ActionMeta,
  StylesConfig,
} from "react-select";

interface Option {
  value: string;
  label: string;
}

interface CustomReactSelectProps
  extends Omit<ReactSelectProps<Option, boolean>, "onChange" | "defaultValue"> {
  label?: string;
  isMulti?: boolean;
  isDisabled?: boolean;
  isClearable?: boolean;
  menuPlacement?: "auto" | "top" | "bottom";
  className?: string;
  placeholder?: string;
  defaultValue?: SingleValue<Option> | MultiValue<Option> | null;
  onChange: (
    newValue: SingleValue<Option> | MultiValue<Option>,
    actionMeta: ActionMeta<Option>
  ) => void;
}

export default function ReactSelect({
  label,
  options,
  value,
  onChange,
  isMulti = false,
  isDisabled = false,
  isClearable = true,
  menuPlacement = "auto",
  placeholder = "Select...",
  defaultValue,
  className,
  ...rest
}: CustomReactSelectProps) {
  const { resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === "dark";

  // Memoize the change handler to prevent unnecessary re-renders
  const handleChange = useCallback(
    (newValue: unknown, actionMeta: ActionMeta<Option>) => {
      onChange(
        newValue as SingleValue<Option> | MultiValue<Option>,
        actionMeta
      );

      // Force blur to remove focus from the component
      const activeElement = document.activeElement as HTMLElement;
      if (activeElement) {
        activeElement.blur();
      }
    },
    [onChange]
  );

  // Memoize styles to prevent recalculation on each render
  const selectStyles = useMemo<StylesConfig<Option, boolean>>(
    () => ({
      control: (provided, state) => ({
        ...provided,
        outline: "none",
        boxShadow: state.isFocused ? "none" : provided.boxShadow,
        borderRadius: "8px",
        fontSize: "14px",
        background: isDarkMode ? "#1C1C1C" : "#ffffff",
        color: isDarkMode ? "#ffffff" : "#1C1C1C",
        borderColor: isDarkMode ? "#555" : "#ccc",
        transition: "border-color 200ms ease",
        "&:hover": {
          borderColor: isDarkMode ? "#777" : "#000",
        },
      }),
      input: (provided) => ({
        ...provided,
        color: isDarkMode ? "#ffffff" : "#1C1C1C",
      }),
      menu: (provided) => ({
        ...provided,
        borderRadius: "8px",
        padding: "4px",
        zIndex: 9999,
        background: isDarkMode ? "#1C1C1C" : "#ffffff",
      }),
      option: (provided, state) => ({
        ...provided,
        fontSize: "14px",
        marginBottom: "4px",
        borderRadius: "8px",
        cursor: "pointer",
        backgroundColor: state.isSelected
          ? isDarkMode
            ? "#333"
            : "#000"
          : state.isFocused
            ? isDarkMode
              ? "#444444"
              : "#f0f0f0"
            : isDarkMode
              ? "#1C1C1C"
              : "#fff",
        color:
          state.isSelected || (state.isFocused && isDarkMode)
            ? "#fff"
            : isDarkMode
              ? "#fff"
              : "#000",
        "&:hover": {
          backgroundColor: isDarkMode ? "#444" : "#f0f0f0",
          color: isDarkMode ? "#fff" : "#000",
        },
      }),
      singleValue: (provided) => ({
        ...provided,
        color: isDarkMode ? "#fff" : "#000",
      }),
      multiValue: (provided) => ({
        ...provided,
        backgroundColor: isDarkMode ? "#333" : "#f0f0f0",
        color: isDarkMode ? "#fff" : "#000",
      }),
      multiValueLabel: (provided) => ({
        ...provided,
        color: isDarkMode ? "#fff" : "#000",
      }),
      multiValueRemove: (provided) => ({
        ...provided,
        color: isDarkMode ? "#fff" : "#000",
        "&:hover": {
          backgroundColor: isDarkMode ? "#555" : "#ddd",
          color: isDarkMode ? "#fff" : "#000",
        },
      }),
    }),
    [isDarkMode]
  );

  return (
    <div className={className}>
      {label && <Label className="mb-1">{label}</Label>}

      <Select
        options={options}
        closeMenuOnSelect={!isMulti}
        value={value}
        onChange={handleChange}
        isMulti={isMulti}
        isDisabled={isDisabled}
        isClearable={isClearable}
        menuPlacement={menuPlacement}
        placeholder={placeholder}
        defaultValue={defaultValue}
        classNamePrefix="react-select"
        styles={selectStyles}
        {...rest}
      />
    </div>
  );
}
