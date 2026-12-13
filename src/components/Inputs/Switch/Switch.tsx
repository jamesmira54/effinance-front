import { ForwardedRef, Fragment, useState } from "react";
import { SwitchProps } from "./Switch.types";
import React from "react";

const Switch: React.FC<SwitchProps> = React.forwardRef(
  (
    {
      enabled = false,
      onChange,
      className,
      name,
      disabled = false,
      variant = "style1",
      id,
      ariaLabel,
      ...props
    },
    ref?: ForwardedRef<HTMLDivElement>,
  ) => {
    // With onChange the parent owns the value (controlled); otherwise the switch keeps its own state.
    const isControlled = onChange !== undefined;
    const [internalOn, setInternalOn] = useState<boolean>(enabled);
    const switchOn = isControlled ? enabled : internalOn;

    return (
      <div ref={ref} x-data="{ switcherToggle: false }">
        <label
          htmlFor={id}
          className={`flex select-none items-center ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
        >
          <div className="relative">
            <input
              id={id}
              disabled={disabled}
              type="checkbox"
              className="sr-only"
              checked={switchOn}
              aria-label={ariaLabel}
              onChange={(event) => {
                if (isControlled) {
                  onChange(event);
                } else {
                  setInternalOn(!internalOn);
                }
              }}
              name={name}
              {...props}
            />
            {variant === "style1" ? (
              <Fragment>
                <div
                  className={`block h-8 w-14 rounded-full bg-meta-9 dark:bg-[#5A616B] ${className}`}
                ></div>
                <div
                  className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition ${switchOn && "!right-1 !translate-x-full !bg-primary dark:!bg-white"}`}
                ></div>
              </Fragment>
            ) : variant === "style2" ? (
              <Fragment>
                <div
                  className={`h-5 w-14 rounded-full bg-meta-9 shadow-inner dark:bg-[#5A616B] ${className}`}
                ></div>
                <div
                  className={`dot absolute -top-1 left-0 h-7 w-7 rounded-full bg-white shadow-switch-1 transition ${switchOn && "!right-0 !translate-x-full !bg-primary dark:!bg-white"}`}
                >
                  {" "}
                </div>
              </Fragment>
            ) : variant === "style3" ? (
              <Fragment>
                <div className="block h-8 w-14 rounded-full bg-meta-9 dark:bg-[#5A616B]"></div>
                <div
                  className={`dot absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${switchOn && "!right-1 !translate-x-full !bg-primary dark:!bg-white"} ${className}`}
                >
                  <span className={`hidden ${switchOn && "!block"}`}>
                    <svg
                      className="fill-white dark:fill-black"
                      width="11"
                      height="8"
                      viewBox="0 0 11 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10.0915 0.951972L10.0867 0.946075L10.0813 0.940568C9.90076 0.753564 9.61034 0.753146 9.42927 0.939309L4.16201 6.22962L1.58507 3.63469C1.40401 3.44841 1.11351 3.44879 0.932892 3.63584C0.755703 3.81933 0.755703 4.10875 0.932892 4.29224L0.932878 4.29225L0.934851 4.29424L3.58046 6.95832C3.73676 7.11955 3.94983 7.2 4.1473 7.2C4.36196 7.2 4.55963 7.11773 4.71406 6.9584L10.0468 1.60234C10.2436 1.4199 10.2421 1.1339 10.0915 0.951972ZM4.2327 6.30081L4.2317 6.2998C4.23206 6.30015 4.23237 6.30049 4.23269 6.30082L4.2327 6.30081Z"
                        fill=""
                        stroke=""
                        strokeWidth="0.4"
                      ></path>
                    </svg>
                  </span>
                  <span className={`${switchOn && "hidden"}`}>
                    <svg
                      className="h-4 w-4 stroke-current"
                      fill="none"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      ></path>
                    </svg>
                  </span>
                </div>
              </Fragment>
            ) : (
              <Fragment>
                <div className="block h-8 w-14 rounded-full bg-black"></div>
                <div
                  className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${switchOn && "!right-1 !translate-x-full"} ${className}`}
                ></div>
              </Fragment>
            )}
          </div>
        </label>
      </div>
    );
  },
);

Switch.displayName = "Switch";

export default Switch;
