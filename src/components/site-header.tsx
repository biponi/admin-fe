import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import { Separator } from "./ui/separator";
import { ButtonGroup, ButtonGroupSeparator } from "./ui/button-group";
import { SidebarTrigger } from "./ui/sidebar";
import { navItems } from "../utils/navItem";
import { useLocation } from "react-router-dom";

import { usePageTitle } from "../contexts/PageContext";

import { hasPagePermission } from "../utils/helperFunction";
import { useSelector } from "react-redux";
import NotificationBell from "../notification/NotificationBell";
import { useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "./ui/button";
import { SettingsPanel } from "./settings-panel";
import AssistantSheet from "./assistant/AssistantSheet";
import { Mascot } from "./assistant/Mascot";
import { HeaderDateTimeWeather } from "./HeaderDateTimeWeather";
import { Oneko, getOnekoCritter } from "./oneko";
import { useSettings } from "../contexts/SettingsContext";
//import topBarBg from "../assets/top-bar-bg.jpg";

interface SiteHeaderProps {
  title?: string;
}

export function SiteHeader({ title }: SiteHeaderProps) {
  const { pageTitle } = usePageTitle();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const { onekoEnabled, setOnekoEnabled, onekoCat, onekoSpeed, onekoFriend } =
    useSettings();

  const pathName = useLocation().pathname;
  const userState = useSelector((state: any) => state?.user);

  // Generate breadcrumb items based on current path
  const generateBreadcrumbs = () => {
    const pathSegments = pathName
      .split("/")
      .filter((segment) => segment !== "");
    const breadcrumbs = [];

    if (pathSegments.length === 0 || pathName === "/home") {
      return [{ title: "Home", href: "/home" }];
    }

    // Find matching nav item
    const currentNavItem = navItems.find((item) =>
      pathName.includes(item.link),
    );
    if (currentNavItem) {
      breadcrumbs.push({ title: "Home", href: "/home" });
      breadcrumbs.push({
        title: currentNavItem.title,
        href: currentNavItem.link,
      });

      // Add custom title if provided (from context or props)
      // const currentTitle = title || pageTitle;
      // if (currentTitle && currentTitle !== currentNavItem.title && currentTitle !== 'Dashboard') {
      //   breadcrumbs.push({ title: currentTitle, href: pathName });
      // }
    } else {
      breadcrumbs.push({ title: "Home", href: "/home" });
      const currentTitle = title || pageTitle;
      if (currentTitle && currentTitle !== "Dashboard") {
        breadcrumbs.push({ title: currentTitle, href: pathName });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <>
      {/* ── Desktop header bar ── */}
      <header
        className={`hidden md:flex sticky  top-0 z-40 h-16 shrink-0 items-center gap-2 border-b shadow
                         border-border bg-background overflow-hidden
                         transition-[width,height] ease-linear
                         group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 `}>
        {/* Static night-landscape backdrop — replaces the animated weather
            scene on desktop; no animation by design. */}
        {/* <div
          aria-hidden='true'
          className='absolute inset-0 z-0 bg-cover bg-center'
          style={{ backgroundImage: `url(${topBarBg})` }}
        /> */}

        {/* Left: sidebar trigger + breadcrumbs (above the backdrop) */}
        <div className='relative z-10 flex flex-1 items-center gap-2 px-4 overflow-hidden'>
          <SidebarTrigger className='-ml-1 shrink-0 text-foreground' />
          <Separator
            orientation='vertical'
            className='mr-2 h-4 hidden sm:block text-foreground'
          />

          {/* Breadcrumbs */}
          <Breadcrumb className='hidden sm:flex bg-muted/60  overflow-hidden text-xs px-6 py-2  rounded-2xl border border-border'>
            <BreadcrumbList>
              {breadcrumbs.map((breadcrumb, index) => (
                <div key={breadcrumb.href} className='flex items-center gap-2'>
                  {index > 0 && (
                    <BreadcrumbSeparator className='hidden md:block' />
                  )}
                  <BreadcrumbItem className='hidden text-foreground md:block'>
                    {index === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage>{breadcrumb.title}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={breadcrumb.href}>
                        {breadcrumb.title}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </div>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Right: date/time/weather + settings + notification (above the
            backdrop) */}
        <div className='relative z-10 flex items-center gap-1.5 px-3'>
          {/* Date, Time & Temperature badge */}
          <HeaderDateTimeWeather />

          <div className='relative group/settings'>
            <div className='absolute inset-0 bg-primary/20 rounded-xl blur-md opacity-0  ' />
            {/* Settings trigger */}
            <ButtonGroup className=' shadow rounded-2xl border border-border'>
              {/* Oneko cat toggle — spawns the cursor-chasing cat */}
              <Button
                variant='secondary'
                size='icon'
                onClick={() => setOnekoEnabled(!onekoEnabled)}
                aria-pressed={onekoEnabled}
                className='relative h-9 w-9 rounded-2xl text-muted-foreground bg-transparent hover:text-foreground hover:bg-muted'>
                <span
                  aria-hidden='true'
                  className='pointer-events-none block h-5 w-5'
                  style={{
                    backgroundImage: `url(${getOnekoCritter(onekoCat).sprite})`,
                    backgroundSize: "160px 80px",
                    backgroundPosition: onekoEnabled
                      ? "-140px -60px" // alert frame while chasing
                      : "-60px -60px", // idle sitting frame
                    imageRendering: "pixelated",
                    filter: getOnekoCritter(onekoCat).filter ?? "none",
                  }}
                />
                <span className='sr-only'>
                  {onekoEnabled ? "Dismiss the cat" : "Release the cat"}
                </span>
              </Button>
              <ButtonGroupSeparator className='bg-border' />
              <Button
                variant='secondary'
                size='icon'
                onClick={() => setSettingsOpen(true)}
                className='relative h-9 w-9 rounded-2xl text-foreground/80 bg-transparent hover:text-muted-foreground hover:bg-muted'>
                <Settings className='h-[18px] w-[18px] ' />
                <span className='sr-only'>Open settings</span>
              </Button>
              <ButtonGroupSeparator className='bg-border' />
              {/* AI Assistant quick panel */}
              {hasPagePermission(
                "assistant",
                "view",
                userState?.permissions,
              ) && (
                <Button
                  variant='secondary'
                  size='icon'
                  onClick={() => setAssistantOpen(true)}
                  className='relative h-9 w-9 rounded-2xl text-foreground/80 bg-transparent hover:text-muted-foreground hover:bg-muted'>
                  <Mascot size={18} label='' />
                  <span className='sr-only'>Open Hikari Spark</span>
                </Button>
              )}
              <ButtonGroupSeparator className='bg-border' />
              {/* Notification bell (renders its own button + portaled panel) */}
              {hasPagePermission(
                "notifications",
                "view",
                userState?.permissions,
              ) && (
                <NotificationBell
                  size='md'
                  variant='ghost'
                  className='rounded-2xl text-foreground/80 hover:text-muted-foreground hover:bg-muted'
                />
              )}
            </ButtonGroup>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      <SettingsPanel open={settingsOpen} onOpenChange={setSettingsOpen} />

      {/* AI Assistant quick panel */}
      <AssistantSheet open={assistantOpen} onOpenChange={setAssistantOpen} />

      {/* The critter(s) themselves (fixed-position, appended to body when active) */}
      <Oneko
        active={onekoEnabled}
        cat={onekoCat}
        speed={onekoSpeed}
        friend={onekoFriend}
      />
    </>
  );
}
