import React from "react";
import { Card, CardContent } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  User,
  Phone,
  MapPin,
  DollarSign,
  Calendar,
  ExternalLink,
  Copy,
} from "lucide-react";
import { CourierOrder } from "../../../services/courierApi";
import {
  getStatusBadgeClasses,
  formatDeliveryStatus,
  DeliveryStatus,
} from "../types";
import dayjs from "dayjs";
import { toast } from "react-hot-toast";
import { Input } from "../../../components/ui/input";
import {
  getProviderConfig,
  getTrackingUrl,
} from "../../../config/courierProviders";

const ProviderLogo: React.FC<{ provider: string }> = ({ provider }) => {
  const cfg = getProviderConfig(provider);
  if (cfg.image) {
    return (
      <img className='rounded-lg shadow w-10' src={cfg.image} alt={cfg.label} />
    );
  }
  return (
    <div
      className={`w-10 h-10 rounded-lg ${cfg.iconBgColor} flex items-center justify-center text-white font-bold shadow`}>
      {cfg.fallbackInitials || cfg.label.charAt(0)}
    </div>
  );
};

interface CourierOrderCardProps {
  order: CourierOrder;
  onViewDetails?: () => void;
}

export const CourierOrderCard: React.FC<CourierOrderCardProps> = ({
  order,
  onViewDetails,
}) => {
  const statusClasses = getStatusBadgeClasses(
    order.deliveryStatus as DeliveryStatus,
  );

  const handleCopyTracking = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  return (
    <Card className='hover:shadow-lg transition-all duration-200 border-border shadow-sm'>
      <CardContent className='p-4 space-y-3'>
        {/* Header */}
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-2'>
            <ProviderLogo provider={order?.provider} />
            <div>
              <h3 className='font-semibold text-foreground'>
                Order #{order.orderId}
              </h3>
              <p className='text-xs text-muted-foreground'>Invoice: {order.invoice}</p>
            </div>
          </div>
          <Badge
            className={`${statusClasses.bg} ${statusClasses.text} border-0`}>
            {formatDeliveryStatus(order.deliveryStatus as DeliveryStatus)}
          </Badge>
        </div>

        {/* Tracking Info */}
        <div className='space-y-2 bg-muted p-3 rounded-lg'>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Consignment:</span>
            <div className='flex items-center gap-2'>
              <span className='font-medium text-foreground'>
                {order.consignmentId}
              </span>
              <Button
                size='sm'
                variant='ghost'
                className='h-6 w-6 p-0'
                onClick={() =>
                  handleCopyTracking(order.consignmentId, "Consignment ID")
                }>
                <Copy className='w-3 h-3' />
              </Button>
            </div>
          </div>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Tracking:</span>
            <div className='flex items-center gap-2'>
              <span className='font-medium text-foreground'>
                {order.trackingCode}
              </span>
              <Button
                size='sm'
                variant='ghost'
                className='h-6 w-6 p-0'
                onClick={() =>
                  handleCopyTracking(order.trackingCode, "Tracking Code")
                }>
                <Copy className='w-3 h-3' />
              </Button>
            </div>
          </div>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Tracking Link:</span>
            <div className='flex items-center gap-2'>
              <Input
                disabled
                type='text'
                className='w-full overflow-hidden border-border text-slate-950 bg-background'
                value={getTrackingUrl(
                  order?.provider,
                  order?.consignmentId,
                  order?.recipientPhone,
                )}
                placeholder='courier'
              />
              <Button
                size='sm'
                variant='ghost'
                className='h-6 w-6 p-0'
                onClick={() =>
                  handleCopyTracking(
                    getTrackingUrl(
                      order?.provider,
                      order?.consignmentId,
                      order?.recipientPhone,
                    ),
                    "Tracking Link",
                  )
                }>
                <Copy className='w-3 h-3' />
              </Button>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className='space-y-2'>
          <div className='flex items-center gap-2 text-sm'>
            <User className='w-4 h-4 text-muted-foreground' />
            <span className='text-foreground font-medium'>
              {order.recipientName}
            </span>
          </div>
          <div className='flex items-center gap-2 text-sm'>
            <Phone className='w-4 h-4 text-muted-foreground' />
            <span className='text-foreground'>{order.recipientPhone}</span>
          </div>
          <div className='flex items-center gap-2 text-sm'>
            <MapPin className='w-4 h-4 text-muted-foreground' />
            <span className='text-foreground line-clamp-1'>
              {order.recipientAddress}
            </span>
          </div>
        </div>

        {/* Amount Info */}
        <div className='flex items-center justify-between p-2 bg-emerald-50 rounded-lg'>
          <div className='flex items-center gap-2'>
            <DollarSign className='w-4 h-4 text-emerald-600' />
            <span className='text-sm text-muted-foreground'>COD Amount:</span>
          </div>
          <span className='text-lg font-bold text-emerald-600'>
            ৳{order.codAmount.toLocaleString()}
          </span>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between pt-2 border-t border-border'>
          <div className='flex items-center gap-1 text-xs text-muted-foreground'>
            <Calendar className='w-3 h-3' />
            {dayjs(order.timestamps.createdAt).format("MMM D, YYYY")}
          </div>
          {onViewDetails && (
            <Button
              size='sm'
              variant='outline'
              onClick={onViewDetails}
              className='gap-2 border-border text-muted-foreground hover:bg-muted transition-all duration-150'>
              <ExternalLink className='w-3 h-3' />
              Details
            </Button>
          )}
        </div>

        {/* Note */}
        {order.note && (
          <div className='text-xs text-muted-foreground bg-amber-50 p-2 rounded border-l-2 border-amber-400'>
            <span className='font-medium'>Note:</span> {order.note}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CourierOrderCard;
