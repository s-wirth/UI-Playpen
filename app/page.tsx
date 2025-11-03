'use client';

import Header from '@/components/Header';
import Card from '@/components/Card';
import ColorPicker from '@/components/ColorPicker';
import Button from '@/components/Button';
import Badge from '@/components/Badge';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-8xl mx-auto">
        <Header
          title="Color Scheme Playground"
          subtitle="Watch your UI transform in real-time"
        />
        <ColorPicker title="Color Picker" />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card title="Welcome">
            <p className="mb-4">
              This is a playground for experimenting with color schemes and UI design.
            </p>
            <div className="flex gap-2 flex-wrap">
              <Badge>Default</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="error">Error</Badge>
            </div>
          </Card>

          <Card title="Buttons & Actions">
            <div className="space-y-3">
              <Button variant="primary" className="w-full">Primary Action</Button>
              <Button variant="secondary" className="w-full">Secondary Action</Button>
              <Button variant="outline" className="w-full">Outline Action</Button>
            </div>
          </Card>

          <Card title="Content Card">
            <p className="mb-3">
              This card demonstrates how text and backgrounds will adapt to your chosen color scheme.
            </p>
            <Button size="sm" variant="primary">Learn More</Button>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card title="Features">
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <span className="text-blue-400">✓</span>
                <span>Real-time color updates</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">✓</span>
                <span>Multiple component types</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">✓</span>
                <span>Responsive design</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">✓</span>
                <span>TypeScript & Next.js</span>
              </li>
            </ul>
          </Card>

          <Card title="Button Sizes">
            <div className="space-y-3">
              <Button size="sm" variant="primary" className="w-full">Small Button</Button>
              <Button size="md" variant="primary" className="w-full">Medium Button</Button>
              <Button size="lg" variant="primary" className="w-full">Large Button</Button>
            </div>
          </Card>
        </div>

        <Card title="Sample Content Section">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-100">About This Project</h4>
            <p>
              This project demonstrates how color schemes can be dynamically applied across an entire
              application. Each component is built to respond to theme changes, creating a cohesive
              and customizable user experience.
            </p>
            <div className="flex gap-3 pt-2">
              <Button variant="primary">Get Started</Button>
              <Button variant="outline">Documentation</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
