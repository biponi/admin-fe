import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import { Label } from "../../../components/ui/label";
import { useToast } from "../../../components/ui/use-toast";
import { MobilePage, MobileStickyActions } from "@/components/mobile";
import { useBulkCommunication } from "../hooks/useBulkCommunication";
import {
  ArrowLeft,
  Send,
  Clock,
  Users,
  Plus,
  X,
  CalendarClock,
  Zap,
  Megaphone,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ButtonLoadingText } from "@/components/loaders";

const CreateSMSCampaign = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { createCampaign } = useBulkCommunication("sms");

  const [campaignName, setCampaignName] = useState("");
  const [message, setMessage] = useState("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [recipientInput, setRecipientInput] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddRecipient = () => {
    const phone = recipientInput.trim();
    if (!phone) return;

    const bdPhoneRegex = /^(\+880|880)?1[3-9]\d{8}$/;
    if (!bdPhoneRegex.test(phone)) {
      toast({
        variant: "destructive",
        title: "Invalid Phone Number",
        description:
          "Please enter a valid Bangladesh phone number (e.g., +880171234567 or 880171234567 or 01712345678)",
      });
      return;
    }

    let formattedPhone = phone;
    if (phone.startsWith("0")) {
      formattedPhone = "+88" + phone;
    } else if (phone.startsWith("880") && !phone.startsWith("+880")) {
      formattedPhone = "+" + phone;
    }

    if (recipients.includes(formattedPhone)) {
      toast({
        variant: "destructive",
        title: "Duplicate",
        description: "This phone number is already in the list",
      });
      return;
    }

    setRecipients([...recipients, formattedPhone]);
    setRecipientInput("");
  };

  const handleRemoveRecipient = (phone: string) => {
    setRecipients(recipients.filter((r) => r !== phone));
  };

  const handleBulkImport = () => {
    const phones = recipientInput
      .split(/[,\n]+/)
      .map((p) => p.trim())
      .filter((p) => p);

    let added = 0;
    let skipped = 0;

    phones.forEach((phone) => {
      const bdPhoneRegex = /^(\+880|880)?1[3-9]\d{8}$/;
      if (!bdPhoneRegex.test(phone)) {
        skipped++;
        return;
      }

      let formattedPhone = phone;
      if (phone.startsWith("0")) {
        formattedPhone = "+88" + phone;
      } else if (phone.startsWith("880") && !phone.startsWith("+880")) {
        formattedPhone = "+" + phone;
      }

      if (!recipients.includes(formattedPhone)) {
        setRecipients((prev) => [...prev, formattedPhone]);
        added++;
      } else {
        skipped++;
      }
    });

    setRecipientInput("");

    toast({
      title: "Import Complete",
      description: `Added ${added} phone numbers${skipped > 0 ? `, skipped ${skipped}` : ""}`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!campaignName.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Campaign name is required",
      });
      return;
    }
    if (!message.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Message is required",
      });
      return;
    }
    if (message.length > 160) {
      toast({
        variant: "destructive",
        title: "Message Too Long",
        description: `SMS message is ${message.length} characters. Maximum is 160 characters.`,
      });
      return;
    }
    if (recipients.length === 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "At least one recipient is required",
      });
      return;
    }
    if (isScheduling && !scheduledFor) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Scheduled date and time is required",
      });
      return;
    }
    if (isScheduling && new Date(scheduledFor) <= new Date()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Scheduled time must be in the future",
      });
      return;
    }

    setLoading(true);

    const campaignData = {
      name: campaignName,
      message,
      recipients,
      scheduledFor: isScheduling ? scheduledFor : undefined,
    };

    const campaignId = await createCampaign(campaignData);
    setLoading(false);

    if (campaignId) {
      navigate(`/bulk-communication/sms/${campaignId}`);
    }
  };

  const charCount = message.length;
  const charPct = Math.min((charCount / 160) * 100, 100);
  const charOverLimit = charCount > 160;

  return (
    <MobilePage
      icon={<Megaphone className='h-5 w-5 text-primary' />}
      title='Create SMS Campaign'
      subtitle='Compose a bulk SMS campaign and choose recipients'
      back
      onBack={() => navigate("/bulk-communication/sms")}
    >
      <div className='min-h-screen bg-muted/60'>
        <div className='max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 space-y-4 md:space-y-6'>
        {/* Page header */}
        <div className='hidden md:block'>
          <PageHeader
            icon={<Megaphone className='h-5 w-5' />}
            title='Create SMS Campaign'
            subtitle='Compose a bulk SMS campaign and choose recipients'
            actions={
              <button
                type='button'
                onClick={() => navigate("/bulk-communication/sms")}
                className='inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground bg-background border border-border/60 rounded-lg hover:bg-muted hover:border-border transition-all duration-150 shadow-sm'>
                <ArrowLeft className='h-4 w-4' />
                Back
              </button>
            }
          />
        </div>
        <form onSubmit={handleSubmit}>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5'>
            {/* ── Left / Main ── */}
            <div className='lg:col-span-2 space-y-5'>
              {/* Campaign info */}
              <div className='bg-background rounded-2xl border border-border shadow-sm p-4 md:p-5 space-y-5'>
                <h2 className='text-sm font-semibold text-foreground'>
                  Campaign details
                </h2>

                <div className='space-y-1.5'>
                  <Label
                    htmlFor='campaignName'
                    className='text-xs font-medium text-muted-foreground'>
                    Campaign name <span className='text-rose-500'>*</span>
                  </Label>
                  <Input
                    id='campaignName'
                    placeholder='e.g. Summer Sale Announcement'
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    required
                    className='h-9 text-sm border-border focus-visible:ring-indigo-500'
                  />
                </div>

                <div className='space-y-1.5'>
                  <Label
                    htmlFor='message'
                    className='text-xs font-medium text-muted-foreground'>
                    Message <span className='text-rose-500'>*</span>
                  </Label>
                  <Textarea
                    id='message'
                    placeholder='Type your SMS message here…'
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    maxLength={160}
                    required
                    className='text-sm border-border resize-none focus-visible:ring-indigo-500'
                  />
                  {/* Character meter */}
                  <div className='space-y-1.5'>
                    <div className='h-1 bg-muted rounded-full overflow-hidden'>
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          charOverLimit
                            ? "bg-rose-500"
                            : charPct > 80
                              ? "bg-amber-400"
                              : "bg-indigo-500"
                        }`}
                        style={{ width: `${charPct}%` }}
                      />
                    </div>
                    <div className='flex justify-between'>
                      <p className='text-xs text-muted-foreground'>
                        Standard SMS — 160 character limit
                      </p>
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          charOverLimit
                            ? "text-rose-600"
                            : charPct > 80
                              ? "text-amber-600"
                              : "text-muted-foreground"
                        }`}>
                        {charCount}/160
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recipients */}
              <div className='bg-background rounded-2xl border border-border shadow-sm p-4 md:p-5 space-y-4'>
                <div className='flex items-center justify-between'>
                  <h2 className='text-sm font-semibold text-foreground'>
                    Recipients
                  </h2>
                  {recipients.length > 0 && (
                    <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100'>
                      <Users className='h-3 w-3' />
                      {recipients.length} added
                    </span>
                  )}
                </div>

                {/* Input row */}
                <div className='flex flex-wrap gap-2'>
                  <Input
                    placeholder='+880171234567 — or paste multiple, comma-separated'
                    value={recipientInput}
                    onChange={(e) => setRecipientInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleBulkImport();
                      }
                    }}
                    className='h-9 text-sm border-border focus-visible:ring-indigo-500 font-mono mobile:min-w-full'
                  />
                  <button
                    type='button'
                    onClick={handleAddRecipient}
                    className='h-9 px-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm inline-flex items-center gap-1.5 shrink-0'>
                    <Plus className='h-3.5 w-3.5' />
                    Add
                  </button>
                  <button
                    type='button'
                    onClick={handleBulkImport}
                    className='h-9 px-3 text-sm font-medium text-muted-foreground bg-background border border-border rounded-lg hover:bg-muted transition-colors shrink-0'>
                    Bulk import
                  </button>
                </div>

                {/* Recipient list */}
                {recipients.length > 0 && (
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                      <span className='text-xs font-medium text-muted-foreground'>
                        Added numbers
                      </span>
                      <button
                        type='button'
                        onClick={() => setRecipients([])}
                        className='text-xs text-rose-500 hover:text-rose-700 transition-colors'>
                        Clear all
                      </button>
                    </div>
                    <div className='max-h-52 overflow-y-auto rounded-lg border border-border divide-y divide-border'>
                      {recipients.map((phone, index) => (
                        <div
                          key={index}
                          className='flex items-center justify-between px-3 py-2 hover:bg-muted transition-colors'>
                          <span className='text-sm font-mono text-foreground'>
                            {phone}
                          </span>
                          <button
                            type='button'
                            onClick={() => handleRemoveRecipient(phone)}
                            className='text-muted-foreground hover:text-rose-500 transition-colors p-0.5 rounded'>
                            <X className='h-3.5 w-3.5' />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {recipients.length === 0 && (
                  <div className='flex flex-col items-center justify-center py-8 text-muted-foreground border border-dashed border-border rounded-xl'>
                    <Users className='h-7 w-7 mb-2' />
                    <p className='text-xs'>No recipients yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── Right / Sidebar ── */}
            <div className='space-y-4'>
              {/* Schedule toggle */}
              <div className='bg-background rounded-2xl border border-border shadow-sm p-4 md:p-5 space-y-4'>
                <h2 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                  <Clock className='h-4 w-4 text-muted-foreground' />
                  Delivery
                </h2>

                {/* Send now / Schedule toggle */}
                <div className='grid grid-cols-2 gap-2 p-1 bg-muted rounded-xl'>
                  <button
                    type='button'
                    onClick={() => setIsScheduling(false)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      !isScheduling
                        ? "bg-background text-indigo-700 shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}>
                    <Zap className='h-3.5 w-3.5' />
                    Send now
                  </button>
                  <button
                    type='button'
                    onClick={() => setIsScheduling(true)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      isScheduling
                        ? "bg-background text-indigo-700 shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}>
                    <CalendarClock className='h-3.5 w-3.5' />
                    Schedule
                  </button>
                </div>

                {isScheduling && (
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='scheduledFor'
                      className='text-xs font-medium text-muted-foreground'>
                      Date & time <span className='text-rose-500'>*</span>
                    </Label>
                    <Input
                      id='scheduledFor'
                      type='datetime-local'
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      className='h-9 text-sm border-border focus-visible:ring-indigo-500'
                    />
                    <p className='text-xs text-muted-foreground'>
                      Timezone: Asia/Dhaka
                    </p>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className='bg-background rounded-2xl border border-border shadow-sm p-4 md:p-5 space-y-3'>
                <h2 className='text-sm font-semibold text-foreground'>
                  Summary
                </h2>
                <dl className='space-y-2.5'>
                  {[
                    {
                      label: "Recipients",
                      value: recipients.length.toLocaleString(),
                    },
                    {
                      label: "Message length",
                      value: (
                        <span
                          className={
                            charOverLimit ? "text-rose-600" : "text-foreground"
                          }>
                          {charCount} / 160
                        </span>
                      ),
                    },
                    {
                      label: "Delivery",
                      value: isScheduling ? (
                        scheduledFor ? (
                          <span className='text-indigo-600 text-xs'>
                            {new Date(scheduledFor).toLocaleString("en-BD", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        ) : (
                          <span className='text-muted-foreground text-xs italic'>
                            Not set
                          </span>
                        )
                      ) : (
                        "Immediate"
                      ),
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className='flex items-center justify-between'>
                      <dt className='text-xs text-muted-foreground'>{label}</dt>
                      <dd className='text-xs font-semibold text-foreground'>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Submit (desktop) */}
              <button
                type='submit'
                disabled={loading}
                className='mobile:hidden w-full h-11 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-200'>
                {loading ? (
                  <ButtonLoadingText text='Creating…' />
                ) : (
                  <>
                    <Send className='h-4 w-4' />
                    {isScheduling ? "Schedule Campaign" : "Send Now"}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Submit (mobile sticky bar) */}
          <MobileStickyActions>
            <button
              type='submit'
              disabled={loading}
              className='m3-ripple w-full h-12 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 rounded-full active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-200'>
              {loading ? (
                <ButtonLoadingText text='Creating…' />
              ) : (
                <>
                  <Send className='h-4 w-4' />
                  {isScheduling ? "Schedule Campaign" : "Send Now"}
                </>
              )}
            </button>
          </MobileStickyActions>
        </form>
        </div>
      </div>
    </MobilePage>
  );
};

export default CreateSMSCampaign;
