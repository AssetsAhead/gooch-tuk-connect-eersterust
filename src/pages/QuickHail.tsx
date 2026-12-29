import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { SafeLocationPicker, type PickedLocation } from "@/components/hailing/SafeLocationPicker";
import { useAuth } from "@/contexts/AuthContext";
import { useRealTimeTracking } from "@/hooks/useRealTimeTracking";
import { HAIL_FARE_RAND, buildHailRide, savePendingHail, takePendingHail } from "@/lib/hailRequest";

const RIDE_STATUS_TEXT: Record<string, { title: string; body: string }> = {
  requested: { title: "Looking for a driver", body: "Your request is with the drivers on shift. Stay where you are." },
  accepted: { title: "A driver is on the way", body: "A driver has taken your ride and is coming to your pickup." },
  in_progress: { title: "You are on your trip", body: "Tell the driver where you want to get off." },
};

export default function QuickHail() {
  const [from, setFrom] = useState<PickedLocation | null>(null);
  const [to, setTo] = useState<PickedLocation | null>(null);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { activeRide, isLoading: rideLoading, createRide, updateRideStatus } = useRealTimeTracking(user?.id, "passenger");
  const resumed = useRef(false);

  const send = async (choice: { from: PickedLocation; to: PickedLocation }) => {
    setSending(true);
    const ride = buildHailRide(choice);
    await createRide(ride.pickupLocation, ride.destination, ride.rideType, ride.price);
    setSending(false);
  };

  // Back from signing in: send the ride the commuter already chose.
  useEffect(() => {
    if (authLoading || !user || rideLoading || resumed.current) return;
    resumed.current = true;
    const pending = takePendingHail();
    if (pending && !activeRide) {
      setFrom(pending.from);
      setTo(pending.to);
      send(pending);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, rideLoading]);

  const hail = () => {
    if (!from || !to) return;
    if (!user) {
      savePendingHail({ from, to });
      navigate("/auth");
      return;
    }
    send({ from, to });
  };

  const status = activeRide ? RIDE_STATUS_TEXT[activeRide.status ?? ""] : null;

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mx-auto max-w-md space-y-4">
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Home
        </Link>
        <h1 className="text-2xl font-bold">Get a tuk-tuk</h1>

        {activeRide && status ? (
          <Card className="border-primary/30">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-xl">
                {activeRide.status === "requested"
                  ? <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  : <CheckCircle2 className="h-5 w-5 text-success" />}
                {status.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground">{status.body}</p>
              <div className="rounded-lg bg-muted p-3 text-sm">
                <div><span className="text-muted-foreground">From:</span> {activeRide.pickup_location}</div>
                <div><span className="text-muted-foreground">To:</span> {activeRide.destination}</div>
                <div><span className="text-muted-foreground">Fare:</span> R{activeRide.price} — pay the driver, cash or card</div>
              </div>
              {activeRide.status === "requested" && (
                <Button variant="outline" className="h-12 w-full" onClick={() => updateRideStatus("cancelled")}>
                  Cancel request
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <SafeLocationPicker title="Where are you?" allowGps value={from} onChange={setFrom} />
            <SafeLocationPicker title="Where to?" value={to} onChange={setTo} />
            <Button className="h-14 w-full text-lg" disabled={!from || !to || sending || authLoading} onClick={hail}>
              {sending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending…</> : "Hail now"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              R{HAIL_FARE_RAND} per person, cash or card. You can get off anywhere along the way.
            </p>
            {!authLoading && !user && (
              <p className="text-center text-xs text-muted-foreground">
                You will be asked to sign in first, so the driver knows who to pick up.{" "}
                <Link to="/ride" className="underline">See waiting tuk-tuks without signing in</Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
