
import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import {
  CalendarDays,
  Users,
  Scissors,
  LayoutDashboard,
  Settings,
  Clock,
  Plus,
  Menu,
  TrendingUp
} from "lucide-react";
import "./style.css";
import { supabase } from "./supabase";
function App() {
const [session, setSession] = useState(null);
 React.useEffect(() => {
  let mounted = true;

  supabase.auth.getSession().then(({ data }) => {
    if (mounted) {
      setSession(data.session);
    }
  });
const { data: listener } = supabase.auth.onAuthStateChange(
  (_event, session) => {
  setSession(session);

if (!session) {
  setShopName("");
  setServices([]);
}
  });

  return () => {
    mounted = false;
    listener.subscription.unsubscribe();
  };
}, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [shopName, setShopName] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
const [customerName, setCustomerName] = useState("");
const [customerEmail, setCustomerEmail] = useState("");
const [customerPhone, setCustomerPhone] = useState("");
const [selectedBarber, setSelectedBarber] = useState("");
const [selectedService, setSelectedService] = useState("");
const [appointmentDate, setAppointmentDate] = useState("");
const [appointmentTime, setAppointmentTime] = useState("");
  async function handleLogin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  setSession(data.session);
  }
  async function loadShop() {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    setShopName("");
    return;
  }

  const { data, error } = await supabase
    .from("shops")
    .select("name")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (error) {
    alert(error.message);
    return;
  }

  setShopName(data?.name || "");
}async function loadServices() {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) return;

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) return;

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false });

  if (error) {
    alert(error.message);
    return;
  }

  setServices(data || []);
}

  async function loadBarbers() {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) return;

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) return;

  const { data, error } = await supabase
    .from("barbers")
    .select("*")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false });

  if (error) {
    alert(error.message);
    return;
  }

  setBarbers(data || []);
}

  async function loadAvailability() {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) return;

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) return;

  const { data, error } = await supabase
    .from("barber_availability")
    .select("*")
    .eq("shop_id", shop.id);

  if (error) {
    alert(error.message);
    return;
  }

  setAvailability(data || []);
}
  async function loadAppointments() {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) return;

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) return;

  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("shop_id", shop.id)
    .order("starts_at", { ascending: true });

  if (error) {
    alert(error.message);
    return;
  }

  setAppointments(data || []);
} 
  async function addBarber() {
  const name = prompt("Enter barber name:");
  if (!name || !name.trim()) return;

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    alert("Please sign in again.");
    return;
  }

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) {
    alert("Could not find your barbershop.");
    return;
  }

  const { error } = await supabase.from("barbers").insert({
    shop_id: shop.id,
    name: name.trim(),
    is_active: true
  });

  if (error) {
    alert(error.message);
    return;
  }

  await loadBarbers();
}
async function toggleBarberStatus(barber) {
  const { error } = await supabase
    .from("barbers")
    .update({ is_active: !barber.is_active })
    .eq("id", barber.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadBarbers();
}
  async function editBarber(barber) {
  const name = prompt("Edit barber name:", barber.name);

  if (!name || !name.trim()) return;

  const { error } = await supabase
    .from("barbers")
    .update({ name: name.trim() })
    .eq("id", barber.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadBarbers();
}
  async function deleteBarber(barber) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${barber.name}?`
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("barbers")
    .delete()
    .eq("id", barber.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadBarbers();
}async function deleteAppointment(appointment) {
  const confirmed = window.confirm(
    `Delete appointment for ${appointment.customer_name}?`
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", appointment.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadAppointments();
}
async function updateAppointmentStatus(appointment, status) {
  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", appointment.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadAppointments();
}
async function editAppointment(appointment) {
  const customerName = prompt(
    "Customer name:",
    appointment.customer_name
  );

  if (!customerName || !customerName.trim()) return;

  const barberName = prompt(
    "Barber name:",
    appointment.barber_name
  );

  if (!barberName || !barberName.trim()) return;

  const { error } = await supabase
    .from("appointments")
    .update({
      customer_name: customerName.trim(),
      barber_name: barberName.trim()
    })
    .eq("id", appointment.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadAppointments();
}
  React.useEffect(() => {
  if (session) {
    loadShop();
    loadServices();
    loadBarbers();
    loadAvailability();
    loadAppointments();
  }
}, [session]);
  const menu = [ 
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Appointments", icon: CalendarDays },
    { name: "Customers", icon: Users },
    { name: "Services", icon: Scissors },
    { name: "Barbers", icon: Users },
    { name: "Working Hours", icon: Clock },
    { name: "Settings", icon: Settings }
  ];
async function addAppointment() {
  if (
    !customerName.trim() ||
    !selectedBarber ||
    !selectedService ||
    !appointmentDate ||
    !appointmentTime
  ) {
    alert("Please complete all required fields.");
    return;
  }

  const barber = barbers.find(item => item.id === selectedBarber);
  const service = services.find(item => item.id === selectedService);

  if (!barber || !service) {
    alert("Please select a valid barber and service.");
    return;
  }

  const startsAt = new Date(`${appointmentDate}T${appointmentTime}`);

  if (isNaN(startsAt.getTime()) || startsAt <= new Date()) {
    alert("Please select a valid future date and time.");
    return;
  }

  const endsAt = new Date(
    startsAt.getTime() + Number(service.duration_minutes) * 60000
  );

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    alert("Please sign in again.");
    return;
  }

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) {
    alert("Could not find your barbershop.");
    return;
    } 
  const { data: conflicts, error: conflictError } = await supabase
  .from("appointments")
  .select("id")
  .eq("shop_id", shop.id)
  .eq("barber_name", barber.name)
  .neq("status", "cancelled")
  .lt("starts_at", endsAt.toISOString())
  .gt("ends_at", startsAt.toISOString())
  .limit(1);

if (conflictError) {
  alert(conflictError.message);
  return;
}

if (conflicts && conflicts.length > 0) {
  alert("This barber already has an appointment at that time. Choose another time.");
  return;
} 
    const { error } = await supabase.from("appointments").insert({
    shop_id: shop.id,
    service_id: service.id,
    customer_name: customerName.trim(),
    customer_email: customerEmail.trim() || null,
    customer_phone: customerPhone.trim() || null,
    barber_name: barber.name,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    status: "pending"
  });

  if (error) {
    alert(error.message);
    return;
  }

  await loadAppointments();

  setCustomerName("");
  setCustomerEmail("");
  setCustomerPhone("");
  setSelectedBarber("");
  setSelectedService("");
  setAppointmentDate("");
  setAppointmentTime("");
  setShowBookingForm(false);

  setActivePage("Appointments");
}
  async function addService() {
  const name = prompt("Enter service name:");
  if (!name || !name.trim()) return;

  const duration = Number(prompt("Duration in minutes:", "30"));
  const price = Number(prompt("Price in euros:", "25"));

  if (!duration || duration <= 0 || price < 0 || !Number.isFinite(price)) {
    alert("Please enter a valid duration and price.");
    return;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    alert("Please sign in again.");
    return;
  }

  const { data: shop, error: shopError } = await supabase
    .from("shops")
    .select("id")
    .eq("owner_id", userData.user.id)
    .maybeSingle();

  if (shopError || !shop) {
    alert("Could not find your barbershop.");
    return;
  }

  const { error } = await supabase.from("services").insert({
    shop_id: shop.id,
    name: name.trim(),
    duration_minutes: duration,
    price_cents: Math.round(price * 100),
    is_active: true
  });

  if (error) {
    alert(error.message);
    return;
  }

  await loadServices();
}
  async function editService(service) {
  const name = prompt("Service name:", service.name);
  if (name === null || !name.trim()) return;

  const durationInput = prompt(
    "Duration in minutes:",
    service.duration_minutes
  );
  if (durationInput === null) return;

  const priceInput = prompt(
    "Price in euros:",
    (service.price_cents / 100).toFixed(2)
  );
  if (priceInput === null) return;

  const duration = Number(durationInput);
  const price = Number(priceInput);

  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    alert("Please enter a valid duration and price.");
    return;
  }

  const { error } = await supabase
    .from("services")
    .update({
      name: name.trim(),
      duration_minutes: duration,
      price_cents: Math.round(price * 100)
    })
    .eq("id", service.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadServices();
}
  async function deleteService(service) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${service.name}?`
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", service.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadServices();
}
if (!session) {
  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="logo">SLOTLY<span>.</span></h1>
        <h2>Welcome back</h2>
        <p>Sign in to manage your barbershop.</p>

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="primary" onClick={handleLogin}>
          Sign in
        </button>
      </div>
    </div>
  );
}
  function renderPage() {
    switch (activePage) {
     
case "Appointments":
  return (
    <>
      <h2>Appointments</h2>
      <p>Manage your barbershop bookings.</p>

      <button
        className="primary"
        onClick={() => setShowBookingForm(!showBookingForm)}
      >
        <Plus size={17} /> {showBookingForm ? "Close" : "New appointment"}
      </button>

      {showBookingForm && (
        <div className="stat-card">
          <h3>New appointment</h3>

          <input
            placeholder="Customer name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Customer email (optional)"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />

          <input
            type="tel"
            placeholder="Customer phone (optional)"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
          />

          <select
            value={selectedBarber}
            onChange={(e) => setSelectedBarber(e.target.value)}
          >
            <option value="">Choose a barber</option>
            {barbers.filter(b => b.is_active).map(barber => (
              <option key={barber.id} value={barber.id}>
                {barber.name}
              </option>
            ))}
          </select>

          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
          >
            <option value="">Choose a service</option>
            {services.filter(s => s.is_active).map(service => (
              <option key={service.id} value={service.id}>
                {service.name} - €{Number(service.price_cents / 100).toFixed(2)}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
          />

          <input
            type="time"
            value={appointmentTime}
            onChange={(e) => setAppointmentTime(e.target.value)}
          />

          <button className="primary" onClick={addAppointment}>
            Save appointment
          </button>
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="empty-state">
          <Clock size={30} />
          <h3>No appointments yet</h3>
          <p>Your appointments will appear here.</p>
        </div>
      ) : (
        appointments.map((appointment) => (
          <div className="stat-card" key={appointment.id}>
            <strong>{appointment.customer_name}</strong>
            <p>Barber: {appointment.barber_name}</p>
            <p>{new Date(appointment.starts_at).toLocaleString()}</p>

            <p>Status:</p>
            <select
              value={appointment.status}
              onChange={(e) =>
                updateAppointmentStatus(appointment, e.target.value)
              }
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <div className="card-actions">
              <button onClick={() => editAppointment(appointment)}>
                Edit
              </button>
              <button onClick={() => deleteAppointment(appointment)}>
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </>
  );


      case "Customers":
        return (
         <>
  <h2>Customers</h2>
  <p>Manage your barbershop customers.</p>

  <div className="empty-state">
    <Users size={30} />
    <h3>Customer database</h3>

    {appointments.length === 0 ? (
      <p>No customers yet. Customers will appear after appointments are created.</p>
    ) : (
      appointments
        .filter((appointment, index) =>
          appointments.findIndex(
            item =>
              item.customer_name.trim().toLowerCase() ===
              appointment.customer_name.trim().toLowerCase()
          ) === index
        )
        .map(appointment => (
          <div className="stat-card" key={appointment.id}>
           <details>
  <summary><strong>{appointment.customer_name}</strong></summary>
           <p>Email: {appointment.customer_email || "Not provided"}</p>
<p>Phone: {appointment.customer_phone || "Not provided"}</p>
            <p>
              {appointments.filter(
                item =>
                  item.customer_name.trim().toLowerCase() ===
                  appointment.customer_name.trim().toLowerCase()
              ).length} appointments
            </p>
             <h4>Appointment history</h4>
{appointments
  .filter(item =>
    item.customer_name.trim().toLowerCase() ===
    appointment.customer_name.trim().toLowerCase()
  )
  .map(item => (
    <p key={item.id}>
      {new Date(item.starts_at).toLocaleString()} — {item.status}
    </p>
  ))}
             </details>
          </div>
        ))
    )}
  </div>
</>
        );

      case "Services":
        return (
          <>
            <h2>Services</h2>
            <p>Manage your haircut services, prices and durations.</p>
            <button onClick={addService}>+ Add Service</button>
            <div className="empty-state">
              <Scissors size={30} />
              <h3>Your services</h3>
{services.length === 0 ? (
  <p>No services added yet.</p>
) : (
  services.map((service) => (
    <div key={service.id}>
      <strong>{service.name}</strong>
      <p>{service.description}</p>
      <p>{service.duration_minutes} minutes · €{(service.price_cents / 100).toFixed(2)}</p>
      <button onClick={() => editService(service)}>
  Edit
</button>
  <button onClick={() => deleteService(service)}>
  Delete
</button>
    </div>
  ))
)}
            </div>
          </>
        );

      case "Barbers":
  return (
    <>
      <h2>Barbers</h2>
      <p>Manage your barbershop team.</p>

      <button onClick={addBarber}>+ Add Barber</button>

      <div className="empty-state">
        <Users size={30} />
        <h3>Your team</h3>

        {barbers.length === 0 ? (
          <p>No barbers added yet.</p>
        ) : (
          barbers.map((barber) => (
            <div key={barber.id}>
              <strong>{barber.name}</strong>
              <p>{barber.is_active ? "Active" : "Inactive"}</p>
              <button onClick={() => toggleBarberStatus(barber)}>
              {barber.is_active ? "Deactivate" : "Activate"}
             </button>
              <button onClick={() => editBarber(barber)}>Edit</button>
              <button onClick={() => deleteBarber(barber)}>Delete</button>
            </div>
          ))
        )}
      </div>
    </>
  );
            case "Working Hours":
        return (
          <>
             <h2>Working Hours</h2>
             <p>Manage your barbers' availability.</p>

            <div className="empty-state">
              <Clock size={30} />
              <h3>Barber availability</h3>
              <p>Set the days and times each barber is available.</p>

              {barbers.length === 0 ? (
                <p>Add a barber first.</p>
              ) : (
                barbers.map((barber) => (
                  <div key={barber.id}>
                    <strong>{barber.name}</strong>
                    <p>
                      {availability.filter(
                        (item) => item.barber_id === barber.id
                        ).length} working-hour entries
                        </p>
                  </div>
                ))
              )}
            </div>
          </>
        );

      case "Settings":
        return (
          <>
            <h2>Settings</h2>
            <p>Manage your barbershop account.</p>
            <div className="empty-state">
              <Settings size={30} />
              <h3>Business settings</h3>
              <p>Opening hours, business details and team settings.</p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="welcome">
              <div>
                <p className="eyebrow">YOUR BUSINESS AT A GLANCE</p>
                <h2>Welcome back.</h2>
                <p>Here's what's happening in your barbershop today.</p>
              </div>
              <button className="primary" onClick={addAppointment}>
                <Plus size={17} /> New appointment
              </button>
            </div>

            <div className="stats">
              <div className="stat-card">
                <span>Today's appointments</span>
                <strong>08</strong>
                <small><CalendarDays size={14} /> Your daily schedule</small>
              </div>
              <div className="stat-card">
                <span>Total customers</span>
                <strong>124</strong>
                <small><Users size={14} /> Customer database</small>
              </div>
              <div className="stat-card">
                <span>Services offered</span>
                <strong>06</strong>
                <small><Scissors size={14} /> Active services</small>
              </div>
              <div className="stat-card">
                <span>Business growth</span>
                <strong>+12%</strong>
                <small><TrendingUp size={14} /> Sample statistic</small>
              </div>
            </div>

            <div className="appointments">
              <h3>Today's schedule</h3>
              <p>Your upcoming appointments</p>
              <div className="empty-state">
                <Clock size={30} />
                <h3>Your schedule starts here</h3>
                <p>Appointments will appear here once your booking system is connected.</p>
                <button className="primary" onClick={addAppointment}>
                  <Plus size={16} /> Add appointment
                </button>
              </div>
            </div>
          </>
        );
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="logo">SLOTLY<span>.</span></h1>
        <p className="menu-label">MENU</p>
        <nav>
          {menu.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={activePage === name ? "active" : ""}
              onClick={() => setActivePage(name)}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          FADEN
          <small>Owner account</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setActivePage("Dashboard")}>
            <Menu />
          </button>
          <span>Workspace / {activePage}</span>
          <div className="profile">A</div>
        </header>

        <section className="content">
          {renderPage()}
          <footer>© 2026 SLOTLY · Barber business management</footer>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
