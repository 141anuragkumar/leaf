import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

// Generate a unique visitor ID and store in localStorage
function getVisitorId(): string {
  let id = localStorage.getItem("visitor_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("visitor_id", id);
  }
  return id;
}

function getDeviceType(): string {
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

export function usePageTracking() {
  useEffect(() => {
    const trackPageView = async () => {
      try {
        await (supabase as any).from("page_views").insert({
          page_path: window.location.pathname,
          visitor_id: getVisitorId(),
          referrer: document.referrer || null,
          user_agent: navigator.userAgent,
          device_type: getDeviceType(),
        });
      } catch (err) {
        console.error("Failed to track page view:", err);
      }
    };
    trackPageView();
  }, []);
}
