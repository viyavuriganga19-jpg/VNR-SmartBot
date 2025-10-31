import { useState, useRef } from "react";
import { Layout } from "@/components/Layout";
import { FloatingRobot } from "@/components/FloatingRobot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Trash2, AlertCircle } from "lucide-react";
import { CartItem } from "@/types/vegetable";
import { getVegetables } from "@/utils/vegetableStorage";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function VoiceBilling() {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transcript, setTranscript] = useState("");
  const [processing, setProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  const processVoiceInput = async (text: string) => {
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-voice', {
        body: { text }
      });

      if (error) throw error;

      if (data.success) {
        const vegetables = getVegetables();
        const veggie = vegetables.find(v => 
          v.name.includes(data.vegetable) || data.vegetable.includes(v.name)
        );

        if (veggie) {
          const existingItem = cart.find(item => item.id === veggie.id);
          
          if (existingItem) {
            setCart(cart.map(item =>
              item.id === veggie.id
                ? {
                    ...item,
                    quantity: item.quantity + data.quantity,
                    total: (item.quantity + data.quantity) * item.price
                  }
                : item
            ));
          } else {
            setCart([...cart, {
              ...veggie,
              quantity: data.quantity,
              total: data.quantity * veggie.price
            }]);
          }

          const newTotal = existingItem 
            ? (existingItem.quantity + data.quantity) * veggie.price + cart.filter(item => item.id !== veggie.id).reduce((sum, item) => sum + item.total, 0)
            : cart.reduce((sum, item) => sum + item.total, 0) + (data.quantity * veggie.price);
          
          toast.success(
            `✓ ${veggie.name} ${data.quantity} కిలో జోడించబడింది\nమొత్తం: ₹${newTotal}`,
            { duration: 3000 }
          );
        } else {
          toast.error(`"${data.vegetable}" కూరగాయ కనుగొనబడలేదు`);
        }
      } else {
        toast.error(data.error || "అర్థం కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి");
      }
    } catch (error) {
      console.error('Voice processing error:', error);
      toast.error("వాయిస్ ప్రాసెసింగ్ విఫలమైంది");
    } finally {
      setProcessing(false);
    }
  };

  const startListening = () => {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast.error("మీ బ్రౌజర్ వాయిస్ రికగ్నిషన్‌ను సపోర్ట్ చేయదు");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'te-IN'; // Telugu language
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      toast.info("వినడం ప్రారంభమైంది... మాట్లాడండి");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        }
      }

      if (finalTranscript) {
        setTranscript(prev => prev + finalTranscript);
        processVoiceInput(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      toast.error(`వాయిస్ రికగ్నిషన్ ఎర్రర్: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      // Only reset if user didn't manually stop
      if (isListening && recognitionRef.current) {
        recognition.start(); // Restart to keep listening
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      setIsListening(false);
      recognitionRef.current.stop();
      recognitionRef.current = null;
      toast.success("వినడం ఆపబడింది");
    }
  };

  const clearCart = () => {
    setCart([]);
    setTranscript("");
    toast.success("కార్ట్ క్లియర్ చేయబడింది");
  };

  const proceedToBill = () => {
    if (cart.length === 0) {
      toast.error("దయచేసి ఐటెమ్‌లను జోడించండి");
      return;
    }
    localStorage.setItem("currentBill", JSON.stringify(cart));
    navigate("/bill");
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

  return (
    <Layout cartCount={cart.length}>
      <FloatingRobot isListening={isListening} />

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Browser Compatibility Warning */}
        {!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              వాయిస్ రికగ్నిషన్ మీ బ్రౌజర్‌లో సపోర్ట్ చేయబడదు. దయచేసి Chrome లేదా Edge ఉపయోగించండి.
            </AlertDescription>
          </Alert>
        )}
        {/* Voice Control */}
        <Card className="p-8 text-center bg-gradient-to-br from-card to-muted/30">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">వాయిస్ బిల్లింగ్</h2>
            <p className="text-muted-foreground">
              మాట్లాడండి మరియు స్వయంచాలకంగా బిల్లు సృష్టించబడుతుంది
            </p>
            {cart.length > 0 && (
              <div className="mt-4 p-4 bg-primary/10 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">మొత్తం బిల్లు</p>
                <p className="text-3xl font-bold text-primary">₹{totalAmount}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {cart.length} ఐటెమ్{cart.length > 1 ? 'లు' : ''}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-center gap-4 mb-6">
            {!isListening ? (
              <Button
                size="lg"
                onClick={startListening}
                disabled={processing}
                className="bg-gradient-to-r from-primary to-success text-white shadow-lg hover:shadow-xl transition-all"
              >
                <Mic className="mr-2 h-5 w-5" />
                {processing ? "ప్రాసెస్ చేస్తోంది..." : "వినడం ప్రారంభించు"}
              </Button>
            ) : (
              <Button
                size="lg"
                variant="destructive"
                onClick={stopListening}
                className="shadow-lg animate-pulse"
              >
                <MicOff className="mr-2 h-5 w-5" />
                ఆపండి
              </Button>
            )}
          </div>

          {transcript && (
            <div className="bg-muted/50 rounded-lg p-4 text-left max-h-40 overflow-y-auto">
              <p className="text-sm font-semibold text-muted-foreground mb-2">
                వినబడింది:
              </p>
              <p className="text-foreground whitespace-pre-wrap">{transcript}</p>
            </div>
          )}
        </Card>

        {/* Cart Items */}
        {cart.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">కార్ట్ ఐటెమ్‌లు</h3>
              <Button variant="outline" size="sm" onClick={clearCart}>
                <Trash2 className="h-4 w-4 mr-2" />
                క్లియర్
              </Button>
            </div>

            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} కిలో × ₹{item.price}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-primary">
                    ₹{item.total}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xl font-bold">మొత్తం:</span>
                <span className="text-2xl font-bold text-primary">
                  ₹{totalAmount}
                </span>
              </div>
              <Button
                onClick={proceedToBill}
                size="lg"
                className="w-full bg-gradient-to-r from-primary to-success"
              >
                బిల్లు చూడండి
              </Button>
            </div>
          </Card>
        )}

        {/* Instructions */}
        <Card className="p-6 bg-muted/30">
          <h3 className="font-bold mb-3">ఎలా ఉపయోగించాలి:</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• "వినడం ప్రారంభించు" బటన్ నొక్కండి</li>
            <li>• కూరగాయ పేరు మరియు పరిమాణం చెప్పండి</li>
            <li>• ఉదాహరణ: "టమాట రెండు కిలోలు" లేదా "Tomato two kilos"</li>
            <li>• English లో కూడా మాట్లాడవచ్చు - స్వయంచాలకంగా తెలుగులోకి మారుతుంది</li>
            <li>• పూర్తయినప్పుడు "ఆపండి" నొక్కండి</li>
            <li>• ఐటెమ్‌లు స్వయంచాలకంగా జోడించబడతాయి</li>
          </ul>
        </Card>
      </div>
    </Layout>
  );
}
