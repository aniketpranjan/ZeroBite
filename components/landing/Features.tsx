import {
  MapPin, Bell, ShieldCheck, BarChart2, Clock, Camera,
} from "lucide-react";
import { Stagger, StaggerItem, FadeUp } from "@/components/ui/motion";

const features = [
  {
    icon: MapPin,
    title: "Location-Based Matching",
    description:
      "Smart geolocation matches surplus listings with the nearest verified NGOs, minimising transport time and food spoilage.",
    color: "text-blue-600 bg-blue-50",
  },
  {
    icon: Bell,
    title: "Real-Time Notifications",
    description:
      "NGOs receive instant push notifications via Pusher when a new listing is posted in their area — zero delay.",
    color: "text-orange-600 bg-orange-50",
  },
  {
    icon: ShieldCheck,
    title: "Verified NGO Partners",
    description:
      "Every NGO goes through a verification process before they can claim food — ensuring accountability and trust.",
    color: "text-green-600 bg-green-50",
  },
  {
    icon: BarChart2,
    title: "Impact Dashboards",
    description:
      "Detailed analytics for donors and NGOs: meals served, CO₂ saved, pickup history, and community reach.",
    color: "text-purple-600 bg-purple-50",
  },
  {
    icon: Clock,
    title: "Expiry Alerts",
    description:
      "Automated reminders and countdown timers ensure food is claimed well before it expires.",
    color: "text-red-600 bg-red-50",
  },
  {
    icon: Camera,
    title: "Photo Verification",
    description:
      "Donors upload food photos via Cloudinary. NGOs confirm pickups with proof — creating a full audit trail.",
    color: "text-teal-600 bg-teal-50",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block text-xs font-semibold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full mb-4">
            Platform Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Everything You Need to{" "}
            <span className="text-green-600">Fight Food Waste</span>
          </h2>
          <p className="mt-4 text-gray-500 text-lg">
            Purpose-built tools that make surplus food redistribution fast,
            reliable, and transparent.
          </p>
        </FadeUp>

        <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, description, color }) => (
            <StaggerItem key={title}>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-200 h-full">
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
