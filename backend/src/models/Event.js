import mongoose from "mongoose";
import { Schema } from "mongoose";

const fieldSchema = new mongoose.Schema({
  label: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ["text","textarea","email","phone","number","select","radio","checkbox","date"], default: "text" },
  required: { type: Boolean, default: false },
  options: [String],
  minLength: Number, maxLength: Number, min: Number, max: Number
}, { _id: true });

const sectionSchema = new mongoose.Schema({
  type: { type: String, required: true },
  title: String,
  content: String,
  items: [String],
  visible: { type: Boolean, default: true }
}, { _id: true });

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  registered: { type: Number, default: 0 },
  description: String
}, { _id: true });

const eventSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  category: String,
  date: Date,
  startTime: String,
  endTime: String,
  venue: String,
  mode: { type: String, enum: ["offline","online"], default: "offline" },
  organizerName: String,
  contactEmail: String,
  videoUrl: String,
  logo: {
    url: String,
    publicId: String
  },
  banner: {
    url: String,
    publicId: String
  },
  moderated: {type:Boolean,default:false},
  status: { type: String, enum: ["draft","published","closed","cancelled"], default: "draft" },
  registrationStart: Date,
  registrationEnd: Date,
  maxRegistrations: Number,
  // theme: { primaryColor: { type: String, default: "#4f46e5" }, font: { type: String, default: "Inter" } },
  publishedPage: Schema.Types.Mixed,
  landingPage: {
    template: {
      type: String,
      enum: ["modern", "classic"],
      default: "modern"
    },

    heading: {
      type: String,
      default: ""
    },

    subheading: {
      type: String,
      default: ""
    },

    description: {
      type: String,
      default: ""
    },

    highlights: {
      type: [String],
      default: []
    },

    theme: {
      primaryColor: {
        type: String,
        default: "#4f46e5"
      },
      backgroundColor: {
        type: String,
        default: "#ffffff"
      },
      textColor: {
        type: String,
        default: "#0f172a"
      },
      font: {
        type: String,
        enum: ["inter", "poppins", "roboto"],
        default: "inter"
      }
    },

    sections: {
      type: [Schema.Types.Mixed],
      default: [
        { type: "about", title: "About the Event", content: "", enabled: true },
        { type: "schedule", title: "Event Schedule", content: "", enabled: true },
        { type: "speakers", title: "Speakers / Guests", content: "", enabled: true },
        { type: "sponsors", title: "Sponsors", content: "", enabled: true },
        { type: "venue", title: "Venue Details", content: "", enabled: true },
        { type: "faqs", title: "FAQs", content: "", enabled: true },
        { type: "contact", title: "Contact Information", content: "", enabled: true }
      ]
    },

    images: {
      type: [{
        url: String, publicId: String
      }],
      default: []
    },

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  sections: [sectionSchema],
  formFields: [fieldSchema],
  tickets: [ticketSchema]
}, { timestamps: true, optimisticConcurrency: true });

export default mongoose.model("Event", eventSchema);
