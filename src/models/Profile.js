const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    mbti: {
      type: String,
      default: '',
      trim: true,
    },
    enneagram: {
      type: String,
      default: '',
      trim: true,
    },
    variant: {
      type: String,
      default: '',
      trim: true,
    },
    tritype: {
      type: String,
      default: '',
      trim: true,
    },
    socionics: {
      type: String,
      default: '',
      trim: true,
    },
    sloan: {
      type: String,
      default: '',
      trim: true,
    },
    psyche: {
      type: String,
      default: '',
      trim: true,
    },
    temperaments: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

ProfileSchema.virtual('id').get(function idGetter() {
  return this._id.toString();
});

module.exports =
  mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);

