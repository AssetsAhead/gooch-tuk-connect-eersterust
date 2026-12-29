import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ACTIVE_RIDE_STATUSES, isActiveRideStatus } from '@/lib/rideFlow';

interface RideUpdate {
  id: string;
  ride_id: string;
  driver_location: any;
  estimated_arrival: string | null;
  status_message: string | null;
  created_at: string;
}

interface Ride {
  id: string;
  passenger_id: string | null;
  driver_id: string | null;
  pickup_location: string;
  destination: string;
  price: number;
  ride_type: string;
  status: string | null;
  created_at: string | null;
}

export const useRealTimeTracking = (userId?: string, userType?: 'driver' | 'passenger') => {
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [rideUpdates, setRideUpdates] = useState<RideUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Fetch current active ride
  const fetchActiveRide = useCallback(async () => {
    if (!userId || !userType) return;
    const column = userType === 'driver' ? 'driver_id' : 'passenger_id';
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq(column, userId)
      .in('status', [...ACTIVE_RIDE_STATUSES])
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching active ride:', error);
      toast({
        title: "Error",
        description: "Failed to fetch active ride",
        variant: "destructive",
      });
    } else {
      setActiveRide(data ?? null);
    }
    setIsLoading(false);
  }, [userId, userType, toast]);

  useEffect(() => {
    fetchActiveRide();
  }, [fetchActiveRide]);

  // Drivers: pick up a ride the moment it is sent to them or they take one
  useEffect(() => {
    if (!userId || userType !== 'driver') return;

    const channel = supabase
      .channel(`driver-rides-${userId}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'rides', filter: `driver_id=eq.${userId}` },
        () => fetchActiveRide()
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'rides', filter: `driver_id=eq.${userId}` },
        () => fetchActiveRide()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, userType, fetchActiveRide]);

  // Fetch ride updates for active ride
  useEffect(() => {
    if (!activeRide) return;

    const fetchRideUpdates = async () => {
      const { data, error } = await supabase
        .from('ride_updates')
        .select('*')
        .eq('ride_id', activeRide.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching ride updates:', error);
      } else {
        setRideUpdates((data || []).map(update => ({
          ...update,
          driver_location: update.driver_location as any
        })));
      }
    };

    fetchRideUpdates();
  }, [activeRide?.id]);

  // Subscribe to real-time ride updates
  useEffect(() => {
    if (!activeRide) return;

    const rideChannel = supabase
      .channel(`ride-updates-${activeRide.id}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'rides',
          filter: `id=eq.${activeRide.id}`,
        },
        (payload) => {
          const updated = payload.new as Ride;
          // Passengers keep a completed ride on screen so they can rate the driver
          if (isActiveRideStatus(updated.status) || (userType === 'passenger' && updated.status === 'completed')) {
            setActiveRide(updated);
          } else {
            // Finished or cancelled: free the screen for the next ride
            setActiveRide(null);
            fetchActiveRide();
          }
          toast({
            title: "Ride Update",
            description: `Ride status changed to: ${payload.new.status}`,
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ride_updates',
          filter: `ride_id=eq.${activeRide.id}`,
        },
        (payload) => {
          const newUpdate = payload.new as RideUpdate;
          setRideUpdates(prev => [newUpdate, ...prev]);
          
          if (newUpdate.status_message) {
            toast({
              title: "Driver Update",
              description: newUpdate.status_message,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(rideChannel);
    };
  }, [activeRide?.id, toast, fetchActiveRide, userType]);

  // Function to update driver location (for drivers)
  const updateDriverLocation = async (location: { lat: number; lng: number }, estimatedArrival?: Date, statusMessage?: string) => {
    if (!activeRide || userType !== 'driver') return;

    const { error } = await supabase
      .from('ride_updates')
      .insert({
        ride_id: activeRide.id,
        driver_location: location,
        estimated_arrival: estimatedArrival?.toISOString(),
        status_message: statusMessage,
      });

    if (error) {
      console.error('Error updating driver location:', error);
      toast({
        title: "Error",
        description: "Failed to update location",
        variant: "destructive",
      });
    }
  };

  // Function to update ride status
  const updateRideStatus = async (status: string) => {
    if (!activeRide) return false;

    const { data, error } = await supabase
      .from('rides')
      .update({ status })
      .eq('id', activeRide.id)
      .select()
      .maybeSingle();

    if (error || !data) {
      console.error('Error updating ride status:', error);
      toast({
        title: "Error",
        description: "Failed to update ride status",
        variant: "destructive",
      });
      return false;
    }

    if (isActiveRideStatus(data.status)) {
      setActiveRide(data);
    } else {
      setActiveRide(null);
      fetchActiveRide();
    }
    return true;
  };

  // Function to accept a ride (for drivers): one sent to this driver, or an open one
  const acceptRide = async (rideId: string) => {
    if (!userId || userType !== 'driver') return false;

    const { data, error } = await supabase
      .from('rides')
      .update({
        driver_id: userId,
        status: 'accepted'
      })
      .eq('id', rideId)
      .eq('status', 'requested')
      .select()
      .maybeSingle();

    if (error || !data) {
      console.error('Error accepting ride:', error);
      toast({
        title: "Could not accept ride",
        description: "This ride may have been taken by another driver",
        variant: "destructive",
      });
      fetchActiveRide();
      return false;
    }

    setActiveRide(data);
    toast({
      title: "Ride Accepted",
      description: `Heading to ${data.pickup_location}`,
    });
    return true;
  };

  // Function to create a new ride (for passengers)
  const createRide = async (pickupLocation: string, destination: string, rideType: string, price: number) => {
    if (!userId || userType !== 'passenger') return;

    const { data, error } = await supabase
      .from('rides')
      .insert({
        passenger_id: userId,
        pickup_location: pickupLocation,
        destination: destination,
        ride_type: rideType,
        price: price,
        status: 'requested'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating ride:', error);
      toast({
        title: "Error",
        description: "Failed to create ride request",
        variant: "destructive",
      });
      return null;
    }

    toast({
      title: "Ride Requested",
      description: "Your ride request has been sent to nearby drivers",
    });
    setActiveRide(data);
    return data;
  };

  return {
    activeRide,
    rideUpdates,
    isLoading,
    updateDriverLocation,
    updateRideStatus,
    acceptRide,
    createRide,
  };
};