import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '../../utils/helpers';

interface SwitchProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, id, ...props }, ref) => {
    const switchId = id || `switch-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className="flex items-center gap-3">
        <button
          role="switch"
          ref={ref}
          type="button"
          id={switchId}
          aria-checked={props.checked}
          aria-disabled={props.disabled}
          className={cn(
            'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            props.checked ? 'bg-primary border-primary' : 'bg-input border-input hover:bg-accent',
            className
          )}
          onClick={() => {
            if (!props.disabled && props.onChange) {
              props.onChange({ target: { ...props, checked: !props.checked } } as any);
            }
          }}
        >
          <span
            className={cn(
              'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow-lg transition-transform',
              props.checked ? 'translate-x-5' : 'translate-x-0'
            )}
          />
        </button>
        {label && (
          <label htmlFor={switchId} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <input
          type="checkbox"
          id={`${switchId}-hidden`}
          className="sr-only"
          checked={props.checked}
          disabled={props.disabled}
          onChange={props.onChange}
          {...props}
        />
      </div>
    );
  }
);

Switch.displayName = 'Switch';