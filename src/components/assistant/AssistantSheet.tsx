import { useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";
import AssistantThread from "./AssistantThread";
import { Mascot, SeasonalBackdrop, announceHikariVersion } from "./Mascot";
import { hikari, getHikariTitle } from "../../lib/hikari";

interface AssistantSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Right-side quick panel hosting the AI assistant chat — the same pattern as
 * SettingsPanel (controlled by the header, no internal trigger). Mounted from
 * site-header (desktop) and mobile-topbar, gated on assistant:view upstream.
 */
const AssistantSheet = ({ open, onOpenChange }: AssistantSheetProps) => {
  useEffect(() => {
    if (open) void announceHikariVersion(["Flexible report filters", "Faster multi-step answers", "Follow-up suggestions"]);
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full sm:max-w-[440px] p-0 flex flex-col gap-0 isolate
          data-[state=open]:duration-300'
      >
        <SeasonalBackdrop />
        <SheetHeader
          className='px-4 py-3 border-b bg-muted/40
            flex flex-row items-center justify-between space-y-0'
        >
          <div className='flex items-center gap-2'>
            <Mascot size={28} label='' />
            <SheetTitle className={`text-sm font-semibold ${hikari.heading}`}>{getHikariTitle()}</SheetTitle>
          </div>
        </SheetHeader>
        {/* Thread fills the remaining height; content unmounts on close so each
            open starts fresh (sessions persist server-side) */}
        {open && <AssistantThread embedded />}
      </SheetContent>
    </Sheet>
  );
};

export default AssistantSheet;
