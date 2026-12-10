import { useState } from 'react';
import { 
  Loader2, Server, Shield, Mic, Cloud, Settings, LogOut, Home, Device, Laptop, Server as ServerIcon, Phone, Tablet, Tv, IoT, RuggedDevice, Monitor, Album, Media, Command, ShieldCheck, Zap, Palette, Settings as SettingsIcon, Key, Eye, Clipboard, Layout, TrendingUp, BarChart, Users, Folder, FolderOpen, Mail, PhoneCall, Clock, ShieldOff, Info, HelpCircle, Warning, Globe 
} from 'lucide-react';

export function EndpointCentralPage() {
  const [isLoading, setIsLoading] = useState(true);

  const features = [
    { title: 'Automated Patching', description: 'Secure your network by automating patch deployment for Windows, Mac, Linux, and third-party applications.', Icon: Zap, href: '/patch-management' },
    { title: 'Threat Detection & Remediation', description: 'Detect, prioritize, and remediate vulnerabilities. Audit and maintain compliance against 130+ CIS benchmarks, UK Cyber Essentials, and NIST benchmarks', Icon: Shield, href: '/vulnerability-management' },
    { title: 'Ransomware Protection', description: 'Gain insights into the root cause of ransomware attacks while providing immediate incident response and preventing future attacks.', Icon: ShieldCheck, href: '/anti-ransomware' },
    { title: 'IT Asset Management', description: 'Manage software and hardware assets along with license and warranty tracking. Monitor software usage and be notified of hardware changes around the clock.', Icon: Folder, href: '/it-asset-management' },
    { title: 'Mobile Device Management', description: 'Empower your mobile workforce and streamline all MDM needs. Centralize device, app, email, and content management, while ensuring compliance and robust security.', Icon: Phone, href: '/mobile-mdm' },
    { title: 'Digital Employee Experience', description: 'Ensure seamless digital experiences by monitoring and fixing issues proactively', Icon: Monitor, href: '/dex' },
    { title: 'Endpoint Privilege Management', description: 'Mitigate insider threats and security breaches by managing privileges, monitoring apps and controlling sensitive data at the endpoint level.', Icon: Key, href: '/privilege-management' },
    { title: 'Browser Security', description: 'Monitor and enforce security measures on the browsers used in your organization.', Icon: Palette, href: '/browser-security' },
  ];

  const stats = [
    { value: '30+', label: 'Million Endpoints', description: 'Managed worldwide', Icon: ServerIcon, bg: 'from-blue-500 to-cyan-600' },
    { value: '35', label: 'K Enterprises', description: 'Trusted by enterprise customers', Icon: Users, bg: 'from-green-500 to-emerald-600' },
    { value: '22', label: 'Years', description: 'In endpoint management industry', Icon: Clock, bg: 'from-purple-500 to-violet-600' },
    { value: '190', label: '+ Countries', description: 'Global presence', Icon: Globe, bg: 'from-orange-500 to-red-600' },
  ];

  const platforms = [
    { name: 'Windows', icon: Laptop },
    { name: 'macOS', icon: Home },
    { name: 'Linux', icon: Monitor },
    { name: 'ChromeOS', icon: Monitor },
    { name: 'Android', icon: Phone },
    { name: 'iOS', icon: Phone },
    { name: 'iPadOS', icon: Tablet },
    { name: 'tvOS', icon: Tv },
  ];

  // Simulate loading
  setTimeout(() => setIsLoading(false), 1500);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Andrion Endpoint Central</h1>
          <Badge variant="secondary" className="hidden sm:inline-flex gap-1">
            <Server className="h-4 w-4" /> Online
          </Badge>
        </div>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {isLoading ? (
          <div className="h-96 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-4">Loading Endpoint Central dashboard...</span>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Stats Row */}
            <div className="lg:col-span-3 space-y-4">
              {stats.map((stat, i) => (
                <div key={i} className={`bg-card rounded-lg p-4 shadow-sm border ${stat.bg}`}>
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.description}</div>
                  <stat.Icon className="h-5 w-5 mt-2 inline" />
                </div>
              ))}
            </div>

            {/* Features Grid */}
            <div className="lg:col-span-9 space-y-4">
              {features.map((feature, i) => (
                <div key={i} className="bg-card rounded-lg p-5 shadow-sm border hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <feature.Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Platforms Section */}
            <div className="lg:col-span-12 mt-8 space-y-2">
              <h2 className="font-semibold text-lg mb-3">Supported Platforms</h2>
              <div className="flex flex-wrap gap-2">
                {platforms.map((p, i) => (
                  <div key={i} className="flex items-center gap-1 px-3 py-1 rounded-md text-sm bg-muted/50">
                    <p className="text-muted-foreground">{p.name}</p>
                    <p className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}