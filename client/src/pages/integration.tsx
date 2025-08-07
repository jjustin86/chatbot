import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, ExternalLink, Lightbulb } from "lucide-react";
import Header from "@/components/header";
import { useToast } from "@/hooks/use-toast";

export default function Integration() {
  const { toast } = useToast();
  const botId = "default-bot"; // This would come from user config

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Code copied to clipboard",
    });
  };

  const basicIntegration = `<script src="https://cdn.chatbotbuilder.com/widget.js"></script>
<script>
  ChatBotWidget.init({
    botId: '${botId}',
    position: 'bottom-right',
    primaryColor: '#2563eb',
    language: 'auto' // auto-detect or specify: 'en', 'ms', 'zh'
  });
</script>`;

  const reactIntegration = `npm install @chatbotbuilder/react`;

  const reactCode = `import { ChatBotWidget } from '@chatbotbuilder/react';

function App() {
  return (
    <div>
      {/* Your app content */}
      <ChatBotWidget
        botId="${botId}"
        position="bottom-right"
        primaryColor="#2563eb"
        language="auto"
      />
    </div>
  );
}`;

  const customStyling = `ChatBotWidget.init({
  botId: '${botId}',
  customCSS: \`
    .chatbot-bubble {
      background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
    }
  \`
});`;

  const eventListeners = `ChatBotWidget.on('message', (data) => {
  console.log('User message:', data.message);
});

ChatBotWidget.on('response', (data) => {
  console.log('Bot response:', data.response);
});`;

  const configOptions = [
    { option: "botId", type: "string", description: "Your unique bot identifier", default: "required" },
    { option: "position", type: "string", description: "'bottom-right', 'bottom-left', 'top-right', 'top-left'", default: "'bottom-right'" },
    { option: "primaryColor", type: "string", description: "Primary theme color (hex code)", default: "'#2563eb'" },
    { option: "language", type: "string", description: "'auto', 'en', 'ms', 'zh'", default: "'auto'" },
    { option: "showTimestamp", type: "boolean", description: "Show message timestamps", default: "true" },
    { option: "enableTyping", type: "boolean", description: "Show typing indicator", default: "true" },
  ];

  return (
    <>
      <Header 
        title="Integration Guide" 
        subtitle="Learn how to embed the chatbot into your website"
      />

      <div className="space-y-8">
        <Card>
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-6">Integration Instructions</h3>
            
            {/* Step 1 */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold mb-4">Step 1: Include the ChatBot Script</h4>
              <p className="text-muted-foreground mb-4">
                Add the following script tag to your website's HTML head section:
              </p>
              <div className="relative bg-slate-900 rounded-lg p-4 overflow-x-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 text-slate-400 hover:text-white"
                  onClick={() => copyToClipboard(basicIntegration)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <pre className="text-green-400 text-sm">
                  <code>{basicIntegration}</code>
                </pre>
              </div>
            </div>

            {/* Step 2 */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold mb-4">Step 2: Configuration Options</h4>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-border">
                  <thead>
                    <tr className="bg-muted">
                      <th className="border border-border px-4 py-2 text-left">Option</th>
                      <th className="border border-border px-4 py-2 text-left">Type</th>
                      <th className="border border-border px-4 py-2 text-left">Description</th>
                      <th className="border border-border px-4 py-2 text-left">Default</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configOptions.map((config, index) => (
                      <tr key={index} className={index % 2 === 0 ? "bg-muted/50" : ""}>
                        <td className="border border-border px-4 py-2 font-mono text-sm">{config.option}</td>
                        <td className="border border-border px-4 py-2">{config.type}</td>
                        <td className="border border-border px-4 py-2">{config.description}</td>
                        <td className="border border-border px-4 py-2">{config.default}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Step 3 */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold mb-4">Step 3: Advanced Integration (React)</h4>
              <p className="text-muted-foreground mb-4">
                For React applications, use our React component:
              </p>
              <div className="relative bg-slate-900 rounded-lg p-4 overflow-x-auto mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 text-slate-400 hover:text-white"
                  onClick={() => copyToClipboard(reactIntegration)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <pre className="text-green-400 text-sm">
                  <code>{reactIntegration}</code>
                </pre>
              </div>
              <div className="relative bg-slate-900 rounded-lg p-4 overflow-x-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 text-slate-400 hover:text-white"
                  onClick={() => copyToClipboard(reactCode)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <pre className="text-green-400 text-sm">
                  <code>{reactCode}</code>
                </pre>
              </div>
            </div>

            {/* Step 4 */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold mb-4">Step 4: Customization Examples</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-border rounded-lg p-4">
                  <h5 className="font-medium mb-2">Custom Styling</h5>
                  <div className="relative bg-slate-900 rounded p-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-1 right-1 text-slate-400 hover:text-white"
                      onClick={() => copyToClipboard(customStyling)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <pre className="text-green-400 text-xs">
                      <code>{customStyling}</code>
                    </pre>
                  </div>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h5 className="font-medium mb-2">Event Listeners</h5>
                  <div className="relative bg-slate-900 rounded p-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-1 right-1 text-slate-400 hover:text-white"
                      onClick={() => copyToClipboard(eventListeners)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <pre className="text-green-400 text-xs">
                      <code>{eventListeners}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Pro Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h4 className="text-lg font-semibold text-blue-800 mb-2 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2" />
                Pro Tips
              </h4>
              <ul className="text-blue-700 space-y-2">
                <li>• Test your integration on different devices and browsers</li>
                <li>• Use the language auto-detection for better user experience</li>
                <li>• Monitor the analytics dashboard for performance insights</li>
                <li>• Regularly update your chatbot rules based on user interactions</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Additional Resources */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-4">Additional Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="justify-start h-auto p-4">
                <ExternalLink className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">API Documentation</p>
                  <p className="text-sm text-muted-foreground">Complete API reference</p>
                </div>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4">
                <ExternalLink className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">Code Examples</p>
                  <p className="text-sm text-muted-foreground">Ready-to-use integration examples</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
