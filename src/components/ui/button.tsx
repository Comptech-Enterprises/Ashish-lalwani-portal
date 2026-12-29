import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Slot } from 'radix-ui';

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-xs font-semibold tracking-[0.14em] whitespace-nowrap uppercase transition-all duration-300 ease-brand select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-gold text-text hover:-translate-y-0.5 hover:bg-[color-mix(in_oklch,var(--gold),black_9%)] hover:shadow-card',
        outline:
          'border-gold-2 bg-transparent text-gold-ink hover:-translate-y-0.5 hover:border-gold hover:bg-gold-2/20',
        secondary:
          'border-gold-2 bg-transparent text-gold-ink hover:-translate-y-0.5 hover:border-gold hover:bg-gold-2/20',
        ghost: 'hover:bg-gold-2/25',
        destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
        link: 'text-gold-ink underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-6',
        xs: 'h-7 px-3 text-[0.625rem]',
        sm: 'h-8 px-4 text-[0.6875rem]',
        lg: 'h-12 px-8',
        icon: 'size-10',
        'icon-xs': 'size-6',
        'icon-sm': 'size-8',
        'icon-lg': 'size-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
