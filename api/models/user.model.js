import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';


export class User extends Model {}

User.init({
  username: {
    type: DataTypes.STRING,
    allowNull: false, // le nom d'utilisateur doit être renseigné
    unique: true, // pas de doublons
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false, // on doit avoir un mdp
  },
  role: {
    type: DataTypes.ENUM('member', 'admin'), // le rôle entre membre ou admin
    allowNull: false,
    defaultValue: 'member', // un user est créé par défaut en tant que membre
  },
  email: {
    type: DataTypes.JSON,
    allowNull: false,
    unique: true,
    defaultValue: null,
    validate: {
      isValidEmail(value) {
        if (value &&!value.adress) {
          throw new Error('L\'adresse email n\'est pas valide.');
        }
        // la suite illisible est du regex validation https://regex101.com/library/SOgUIV tiré d'ici
        if (value && value.address && /^((?!\.)[\w-_.]*[^.])(@\w+)(\.\w+(\.\w+)?[^.\W])$/.test(value.address)) {
          throw new Error('L\'adresse email n\'est pas valide.');
        }
      },
    },
  },
},
{
  // options du Model ici
  sequelize,
  modelName: 'User',
},
);
