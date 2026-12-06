import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { User, Bell, Shield, Palette, Moon, Sun, Save, Loader2 } from 'lucide-react'

export function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ]

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: '',
    location: '',
    website: '',
  })

  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    interviewReminders: true,
    weeklyReports: false,
    marketingEmails: false,
  })

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: false,
  })

  const [appearance, setAppearance] = useState({
    theme: 'system',
    compactMode: false,
    animations: true,
  })

  const handleSave = async (section) => {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setLoading(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-dark-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-dark-600 dark:text-dark-400">Manage your account and preferences</p>
      </div>

      {success && (
        <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-center space-x-3">
          <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
            <svg className="h-5 w-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <p className="text-green-800 dark:text-green-200">Settings saved successfully!</p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="lg:w-64 flex-shrink-0">
          <CardContent className="p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'text-dark-600 hover:bg-dark-100 dark:text-dark-300 dark:hover:bg-dark-800'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        <div className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle>{tabs.find(t => t.id === activeTab)?.label}</CardTitle>
              <CardDescription>
                {activeTab === 'profile' && 'Manage your personal information'}
                {activeTab === 'notifications' && 'Configure notification preferences'}
                {activeTab === 'security' && 'Update password and security settings'}
                {activeTab === 'appearance' && 'Customize the look and feel'}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {activeTab === 'profile' && (
                <form onSubmit={(e) => { e.preventDefault(); handleSave('profile') }} className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      name="name"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email"
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      required
                    />
                  </div>
                  <Input
                    label="Bio"
                    name="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    hint="Tell us about yourself"
                    as="textarea"
                    rows={3}
                  />
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Input
                      label="Location"
                      name="location"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    />
                    <Input
                      label="Website"
                      name="website"
                      type="url"
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      placeholder="https://example.com"
                    />
                  </div>
                  <Button type="submit" loading={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </Button>
                </form>
              )}

              {activeTab === 'notifications' && (
                <form onSubmit={(e) => { e.preventDefault(); handleSave('notifications') }} className="space-y-6">
                  <div className="space-y-4">
                    {[
                      { key: 'emailUpdates', label: 'Email Updates', desc: 'Receive updates about new features and improvements' },
                      { key: 'interviewReminders', label: 'Interview Reminders', desc: 'Get reminded about upcoming scheduled interviews' },
                      { key: 'weeklyReports', label: 'Weekly Reports', desc: 'Receive weekly summary of your interview progress' },
                      { key: 'marketingEmails', label: 'Marketing Emails', desc: 'Receive occasional promotional emails' },
                    ].map(({ key, label, desc }) => (
                      <label key={key} className="flex items-center justify-between p-4 rounded-lg border border-dark-200 dark:border-dark-700 hover:bg-dark-50 dark:hover:bg-dark-800/50 cursor-pointer">
                        <div>
                          <p className="font-medium text-dark-900 dark:text-white">{label}</p>
                          <p className="text-sm text-dark-500 dark:text-dark-400">{desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifications[key]}
                          onChange={(e) => setNotifications({ ...notifications, [key]: e.target.checked })}
                          className="h-5 w-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                        />
                      </label>
                    ))}
                  </div>
                  <Button type="submit" loading={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Preferences
                  </Button>
                </form>
              )}

              {activeTab === 'security' && (
                <form onSubmit={(e) => { e.preventDefault(); handleSave('security') }} className="space-y-6">
                  <div className="p-4 rounded-lg border border-dark-200 dark:border-dark-700 bg-dark-50 dark:bg-dark-800/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-dark-900 dark:text-white">Two-Factor Authentication</p>
                        <p className="text-sm text-dark-500 dark:text-dark-400">Add an extra layer of security to your account</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={security.twoFactor}
                        onChange={(e) => setSecurity({ ...security, twoFactor: e.target.checked })}
                        className="h-5 w-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                  <div className="pt-6 border-t border-dark-200 dark:border-dark-700">
                    <h4 className="font-medium text-dark-900 dark:text-white mb-4">Change Password</h4>
                    <Input
                      label="Current Password"
                      name="currentPassword"
                      type="password"
                      value={security.currentPassword}
                      onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                      required
                    />
                    <Input
                      label="New Password"
                      name="newPassword"
                      type="password"
                      value={security.newPassword}
                      onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                      hint="Must be at least 8 characters"
                      required
                    />
                    <Input
                      label="Confirm New Password"
                      name="confirmPassword"
                      type="password"
                      value={security.confirmPassword}
                      onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                      required
                    />
                    <Button type="submit" loading={loading} disabled={security.newPassword !== security.confirmPassword}>
                      <Save className="mr-2 h-4 w-4" />
                      Update Password
                    </Button>
                  </div>
                </form>
              )}

              {activeTab === 'appearance' && (
                <form onSubmit={(e) => { e.preventDefault(); handleSave('appearance') }} className="space-y-6">
                  <div>
                    <label className="label">Theme</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: 'light', label: 'Light', icon: Sun },
                        { value: 'dark', label: 'Dark', icon: Moon },
                        { value: 'system', label: 'System', icon: Palette },
                      ].map((theme) => (
                        <button
                          key={theme.value}
                          type="button"
                          onClick={() => setAppearance({ ...appearance, theme: theme.value })}
                          className={`p-4 rounded-lg border-2 text-center transition-all ${
                            appearance.theme === theme.value
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                              : 'border-dark-200 hover:border-dark-300 dark:border-dark-600 dark:hover:border-dark-500'
                          }`}
                        >
                          <theme.icon className="mx-auto h-6 w-6 mb-2 text-dark-600 dark:text-dark-400" />
                          <p className="font-medium text-dark-900 dark:text-white">{theme.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    {[
                      { key: 'compactMode', label: 'Compact Mode', desc: 'Reduce spacing for more content on screen' },
                      { key: 'animations', label: 'Animations', desc: 'Enable transitions and animations' },
                    ].map(({ key, label, desc }) => (
                      <label key={key} className="flex items-center justify-between p-4 rounded-lg border border-dark-200 dark:border-dark-700 hover:bg-dark-50 dark:hover:bg-dark-800/50 cursor-pointer">
                        <div>
                          <p className="font-medium text-dark-900 dark:text-white">{label}</p>
                          <p className="text-sm text-dark-500 dark:text-dark-400">{desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={appearance[key]}
                          onChange={(e) => setAppearance({ ...appearance, [key]: e.target.checked })}
                          className="h-5 w-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                        />
                      </label>
                    ))}
                  </div>
                  <Button type="submit" loading={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Appearance
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}