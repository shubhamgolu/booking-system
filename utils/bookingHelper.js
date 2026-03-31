// Format booking items for API
export const formatBookingItems = (items) => {
  return items.map((item, index) => ({
    service: item.service_id,
    start_time: item.start_time,
    end_time: item.end_time,
    duration: item.duration,
    therapist: item.therapist_id,
    requested_person: item.requested_person || 0,
    price: item.price || '0.00',
    quantity: item.quantity || '1',
    service_request: item.service_request || '',
    commission: item.commission || null,
    customer_name: item.customer_name,
    primary: item.primary || (index === 0 ? 1 : 0),
    item_number: index + 1,
    room_segments: item.room_segments || [{
      room_id: item.room_id,
      item_type: item.item_type || 'single-bed',
      meta_service: item.meta_service || null,
      start_time: item.start_time,
      end_time: item.end_time,
      duration: item.duration,
      priority: item.priority || 1
    }]
  }));
};

// Parse booking data from API response
export const parseBookingData = (apiResponse) => {
  if (!apiResponse || !apiResponse.data) return null;
  
  const data = apiResponse.data.data || apiResponse.data;
  
  return {
    id: data.id,
    customer_id: data.customer_id,
    customer_name: data.customer_name,
    service_at: data.service_at,
    items: data.items?.map(item => ({
      id: item.id,
      service_id: item.service,
      service_name: item.service_name,
      start_time: item.start_time,
      end_time: item.end_time,
      duration: item.duration,
      therapist_id: item.therapist,
      therapist_name: item.therapist_name,
      room_id: item.room_segments?.[0]?.room_id,
      room_name: item.room_segments?.[0]?.room_name,
      price: item.price,
      status: item.status
    })),
    source: data.source,
    note: data.note,
    status: data.status,
    created_at: data.created_at,
    updated_at: data.updated_at
  };
};