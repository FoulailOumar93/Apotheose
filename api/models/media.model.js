import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { User } from './user.model.js';

export class Media extends Model {}

Media.init({
  title: {
    type: DataTypes.STRING(50),
    allowNull: false, // le titre du média est obligatoire
    unique: true, // et unique
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false, // description courte, obligatoire
  },
  img_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  release_date: {
    type: DataTypes.DATE,
  },
  category: {
    type: DataTypes.ENUM('film', 'série', 'manga'),
    allowNull: false,
  },
  is_validated: {
    type: DataTypes.BOOLEAN, // validée par un admin Y/N
    defaultValue: false,
    allowNull: false,
  },
  validated_by: {
    type: DataTypes.INTEGER, // l'id de l'user qui a validé le média en question, clé étrangère de la table users
    references: {
      model: User,
      key: 'id',
    },
    allowNull: false,
  },
}, {
  // model options go here
  sequelize,
  modelName: 'Media',
},
);