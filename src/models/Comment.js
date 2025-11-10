const mongoose = require('mongoose');

const { Schema } = mongoose;

const CommentSchema = new Schema(
  {
    profile: {
      type: Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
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
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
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

        if (ret.user) {
          if (ret.user.id) {
            ret.user = {
              id: ret.user.id,
              name: ret.user.name,
            };
          } else if (ret.user._id) {
            ret.user = {
              id: ret.user._id.toString(),
              name: ret.user.name,
            };
          } else {
            ret.user = ret.user.toString();
          }
        }

        if (ret.profile) {
          if (ret.profile.id) {
            ret.profile = ret.profile.id;
          } else if (ret.profile._id) {
            ret.profile = ret.profile._id.toString();
          } else {
            ret.profile = ret.profile.toString();
          }
        }

        if (Array.isArray(ret.likes)) {
          ret.likes = ret.likes.map((value) => value.toString());
        }

        return ret;
      },
    },
  }
);

CommentSchema.virtual('id').get(function idGetter() {
  return this._id.toString();
});

CommentSchema.methods.syncLikesCount = function syncLikesCount() {
  this.likesCount = this.likes.length;
};

CommentSchema.pre('save', function preSave(next) {
  this.syncLikesCount();
  next();
});

module.exports =
  mongoose.models.Comment || mongoose.model('Comment', CommentSchema);

