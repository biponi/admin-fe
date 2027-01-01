/**
 * CreatorInfoPopover
 * Click-to-reveal card showing who created an order.
 * Customer-created orders show the order's customer details;
 * staff-created orders lazily fetch the panel user by `createdByUserId`.
 */

import React, { useState } from "react";
import { Mail, Phone, Check, Globe } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { getUserById } from "../../../api";
import { getInitialsWord } from "../../../utils/functions";
import type { IOrder } from "../types";
import WebsiteIcon from "../../../assets/customer.png";

interface CreatorInfoPopoverProps {
  order: IOrder;
}

interface CreatorDetails {
  name: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
}

// Module-level cache so repeated opens/rows for the same staff user skip the network call.
const staffUserCache = new Map<string, CreatorDetails>();

/** Masks the middle `maskLen` characters of a value, e.g. "01712345678" -> "017*****678". */
const maskMiddle = (value: string, maskLen = 5): string => {
  if (!value) return value;
  if (value.length <= maskLen) return "*".repeat(value.length);
  const start = Math.floor((value.length - maskLen) / 2);
  return (
    value.slice(0, start) + "*".repeat(maskLen) + value.slice(start + maskLen)
  );
};

export const CreatorInfoPopover: React.FC<CreatorInfoPopoverProps> = ({
  order,
}) => {
  const isCustomerCreated =
    order?.orderCreatedBy === "customer" || !order?.createdByUserId;

  const [staffDetails, setStaffDetails] = useState<CreatorDetails | null>(
    order?.createdByUserId
      ? staffUserCache.get(String(order.createdByUserId)) ?? null
      : null
  );
  const [loading, setLoading] = useState(false);

  const details: CreatorDetails = isCustomerCreated
    ? {
        name: order?.customer?.name || "Customer",
        email: order?.customer?.email,
        phoneNumber: order?.customer?.phoneNumber,
      }
    : staffDetails ?? {
        name: order?.orderCreatedBy || "Unknown",
        avatar: order?.creatorAvatar,
      };

  const handleOpenChange = async (open: boolean) => {
    if (
      !open ||
      isCustomerCreated ||
      !order?.createdByUserId ||
      staffDetails ||
      loading
    ) {
      return;
    }

    const cached = staffUserCache.get(String(order.createdByUserId));
    if (cached) {
      setStaffDetails(cached);
      return;
    }

    setLoading(true);
    const response = await getUserById(Number(order.createdByUserId));
    setLoading(false);

    if (response?.success && response?.data) {
      const fetched: CreatorDetails = {
        name: response.data.name || order.orderCreatedBy,
        email: response.data.email,
        phoneNumber: response.data.mobile_number,
        avatar: response.data.avatar || order?.creatorAvatar,
      };
      staffUserCache.set(String(order.createdByUserId), fetched);
      setStaffDetails(fetched);
    }
  };

  const initials = getInitialsWord(details.name || "NA");
  const avatarSrc = isCustomerCreated ? WebsiteIcon : details.avatar;
  const phoneDisplay = details.phoneNumber
    ? isCustomerCreated
      ? details.phoneNumber
      : maskMiddle(details.phoneNumber)
    : null;

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type='button'
          className='rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'>
          <Avatar className='h-8 w-8 rounded-lg'>
            <AvatarImage src={avatarSrc} alt={details.name} />
            <AvatarFallback className='rounded-lg bg-primary/10 text-primary font-semibold'>
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className='w-72 overflow-hidden rounded-2xl border-0 p-0 shadow-2xl ring-1 ring-black/5'
        align='start'>
        {loading ? (
          <div className='flex h-40 items-center justify-center'>
            <p className='text-sm text-muted-foreground'>
              Loading details...
            </p>
          </div>
        ) : (
          <>
            {/* Hero photo */}
            <div className='relative h-56 w-full'>
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={details.name}
                  className='h-full w-full object-cover object-top'
                />
              ) : (
                <div className='flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-primary/70'>
                  <span className='text-3xl font-bold tracking-wide text-primary-foreground'>
                    {initials}
                  </span>
                </div>
              )}

              {/* Legibility gradient */}
              <div className='absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent' />

              {/* Verified / source badge */}
              <span className='absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-teal-500 shadow-md ring-2 ring-white/90'>
                {isCustomerCreated ? (
                  <Globe className='h-3.5 w-3.5 text-white' />
                ) : (
                  <Check className='h-3.5 w-3.5 text-white' strokeWidth={3} />
                )}
              </span>

              {/* Name + role overlay */}
              <div className='absolute inset-x-0 bottom-0 p-3'>
                <p className='truncate text-base font-semibold leading-tight text-white drop-shadow-sm'>
                  {details.name}
                </p>
                <p className='mt-0.5 truncate text-xs font-medium text-white/80'>
                  {isCustomerCreated
                    ? "Placed via website"
                    : "Admin · Order creator"}
                </p>
              </div>
            </div>

            {/* Contact chips */}
            <div className='flex flex-wrap gap-2 bg-popover p-3'>
              {details.email && (
                <a
                  href={`mailto:${details.email}`}
                  className='inline-flex min-w-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/70'>
                  <Mail className='h-3.5 w-3.5 shrink-0 text-muted-foreground' />
                  <span className='truncate'>{details.email}</span>
                </a>
              )}
              {phoneDisplay && (
                <a
                  href={`tel:${details.phoneNumber}`}
                  className='inline-flex min-w-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/70'>
                  <Phone className='h-3.5 w-3.5 shrink-0 text-muted-foreground' />
                  <span className='truncate'>{phoneDisplay}</span>
                </a>
              )}
              {!details.email && !phoneDisplay && (
                <span className='text-xs text-muted-foreground'>
                  No contact details available
                </span>
              )}
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CreatorInfoPopover;
