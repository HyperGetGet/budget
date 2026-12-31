// Service worker : l'appli s'ouvre sans connexion et se met à jour toute seule dès qu'une nouvelle version est publiée
const CACHE = "bf-v2.8.62";
const IMG = "bf-img";   // photos des recettes (Wikimedia Commons), gardées d'une version à l'autre pour l'usage hors ligne
const LIB = "bf-lib";   // v1.28 : bibliothèque Firebase (versionnée, ne change jamais) ; v1.39 : polices
const STYLE286 = "interface-2.8.62.css";
const RELEVES = "releves-2.8.62.js", NOTICE = "notice-2.8.62.js", ECRANS = "ecrans-2.8.62.js";   // 2.8.10 : écran des relevés, chargé à la demande mais gardé pour le hors connexion
const MENUS = "menus-2.8.62.js", POLICE7 = "Poppins-BoldItalic.ttf", SRI7 = "sha256-g8fQc9/lUVbeqFijv6djLsBAKkkuDsUOEusX+Rk4hnw=";
const SHELL = [STYLE286, RELEVES, NOTICE, ECRANS, MENUS, POLICE7, "./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png","icon-maskable-512.png","icon-b-192.png","icon-b-512.png","icon-b-maskable-512.png","400Regular.woff","700Bold.woff","lac.webp"];
const PART = "bf-partage";   // v1.96 : ticket reçu par « Partager » → Budget, en attente d'être lu par l'appli
const DELAI = 2500;     // v1.39 : au-delà, on ouvre l'appli avec la copie du téléphone (réseau faible, train)


// Uniquement les fichiers du catalogue au sein du répertoire d'installation.
// Le téléchargement démarre sur message du client, après son premier affichage.
const LOTS28={"animations/2.8.62/cochon.bin":"5882ef9b6ee434d157b44890414b43f613869804a0fde1e40846c43d73dcc6de","animations/2.8.62/barbu.bin":"47a85f4ff7fed9efa24ca36af990450b61e964b1bfe0405415781808956f1d03","animations/2.8.62/coffre.bin":"ab41ba9aca67d4269cf6fb4f66b7b3f13c071ee14a781f44186f1b4280ea315a","animations/2.8.62/voiture.bin":"e23cc2be2cb3d8f2d382e9abfc0e1840c68ae782f7765b2ec4291ec781e3f0e1","animations/2.8.62/macbook.bin":"b17551e55bd7cda7ebbecb0ac87364541a3ca469dc46e6bbd4a92cd9d84417af","animations/2.8.62/poele.bin":"8234974bb8daee9e3eaab9593e88d6cc327f2795104ccdad8b05966dbfe5ddc5","animations/2.8.62/panier.bin":"3813955943ebcbc9a795476844c5853f2383cb5b5ceb0b644bdfb5d1d21e11a7","animations/2.8.62/plante.bin":"8011462684182e29f26b1238cc79d3216438d2544b792a6873ca8e2f82644623","animations/2.8.62/pompe.bin":"5f31872b88a7f34c7e5de27a95a5c134dc4aba90500b6e619bdada4f31b0fc64","animations/2.8.62/poubelle.bin":"52cb40d12cd62d806dc84d9455ab621aa8154cef88c2810f0f56da3c59502f1c"};
const CACHE28="bf-anim-2.8.62";
const lots28=new Map(Object.entries(LOTS28).map(([p,h])=>[new URL(p,self.registration.scope).href,h]));
const actifs28=new Map();
const plats7=new Map(Object.entries({...{"plats/IAmwpfkdm3.webp":"d622fc4df7e8066b39d8132196f94ea01814e4bb08b4271694c847bb2d6dfe66","plats/IAmwpggcmi.webp":"203c3daea60bea6b3866b35e25c9bfc03079ac071cfb6939782d8979acc444aa","plats/R01.webp":"0ed770da30d5d1dd081624112d44e58f64606a6558f924730eb1b7ffd13cb763","plats/R02.webp":"22ae0dac4225855a2b89b4e6749cbb598b4514c52a8e124407a604ce5c5c2390","plats/R03.webp":"40cb73a8eb1c0a1d7cd6014e11dd7832a27c813a9b6d4c05dfeee3472fb57c35","plats/R04.webp":"e4b8a86c9ddff8bb550dedae8e3691efb730bca3054dfffe56b322c8d07c3996","plats/R05.webp":"9aaf6152308a8e596251a21cfef7dffbc4e3ed94641488b9c0c7f40c555fa594","plats/R06.webp":"52b4146fe141f62d99dbb7fba35aceb60c3fb4383e72ae4d170d3529ec13ef02","plats/R07.webp":"863540fbdc8a41a860f8b9e9ec4cfaab00b5138d9bfae964920866fe50662023","plats/R08.webp":"3cf0db4d56eb062cca5f9aa7060b16e036724e1b82def50c2452c9be0313db49","plats/R09.webp":"e8788989fabadec6d1f71b01a05b3b33fac8f7a591bf5be5f4ba3259ca77d5ed","plats/R10.webp":"a839173095d19cf2feeeb0c55b61481458a756338fefff003ab198ff6ddfc1b8","plats/R11.webp":"376283208db345472408dba7d70e51945312e9ee58b21de6eace01568db11f1f","plats/R12.webp":"b2ca0f9fb9ff8bd4a36e19a524b67876e431f29c11ba29320bcd12bcfad1f4da","plats/R13.webp":"5278961d7b67ed3cc63f1e52f0d9dada49756e7959d31a13ca3745537c48730f","plats/R14.webp":"56a40ed1dabcec506608939888ccd2f822f9a009a0396957ce5c93a0964d4dbd","plats/R15.webp":"656731b5cd0de3082ce121407afffdcdbd2bf8a6e4c239e4630013f620f084fc","plats/R16.webp":"4cf8e40129cd013dd168807fcece5e487cdacdf3950513fd6f436f0846ad62de","plats/R17.webp":"b1f14945c713577c8ea58dd42d731fdb7da204f49137689a11cf2acb7e65a150","plats/R18.webp":"d0fa5874c97ac2cf657ddaf0138d6e7fe38f376792daf23d9bd917713ce628fd","plats/R19.webp":"7fc30d79ed5abf0ab7fe436550b76622db2764669f5d09a7cf333477564a2d13","plats/R20.webp":"080f5eeaf4321f12dd35188ad1d57e5839c9027b36c966d325509f3a24594b74","plats/R21.webp":"caedff4349ca3c209af0d68f26b423930157f583cd26a60745a66834be4227e6","plats/R22.webp":"eee5c15cfc22b08b5f31aa52b1c2e1ca012278f1af5af5369e26a5bf747d8fff","plats/R23.webp":"c4df963d1f49a5e46adc56044c27ff1598575baee8afc8dcdf3d0c3d0eb4e417","plats/R24.webp":"2c86671a04cf522064871358efc16c81a6919d48feb1974bdbe5c9401fbeab2c","plats/R25.webp":"dbb9c1fc18aff9041695ffa998d1bcd589794b5f78346e8924cb31244aa1aa32","plats/R26.webp":"8e3ba8d9c67085d46de25a96a390130efe1463b4fea29fef18b2dcfe510b11eb","plats/R27.webp":"e6bdc8a8113ac08200130db892167deb5071770c04ddf4a85b520f0581f90bea","plats/R28.webp":"1b42768be3371b0d419be09034112a84cce034ae5ea12ace216ca632f784a64e","plats/R29.webp":"44f992c285bf888be2a9eeae3768f39824ac41b17522d87053d1ecad2495b88d","plats/R30.webp":"e0db267a1dc9dc08bba3403187a85c1f7fc4e5a99c48e4ce61d97f12b6ecd51f","plats/R31.webp":"18ba62dff4a447d42033908372bf1ef2aecb3fdaf377fd75290f3d44df7e7d60","plats/R32.webp":"27cf8a3de291445088deb83b1943669d9a865148916607019d5ae916cf57d606","plats/R33.webp":"22313ba214a1ad571022496b58d7d0db1f804d84710c20847875b4984ea5bcd1","plats/R34.webp":"2aa0472f455f78037da84d61b996d5318d0417945d3fefb8ccb507dc274fe797","plats/R35.webp":"4a71fa437f12f7923caf8c80ba5f29e40fc7a2418ff428a80d0a33064304a8e3","plats/R36.webp":"f8027d23c3dd850a9044f9f7ec5f66f1b5a6c773d4ef1c44e11cb056e0d5d668","plats/R37.webp":"45c1d94993df6112c4711c10c51d026488dd2a2326397c50cd581a137c5ffa9f","plats/R38.webp":"c10ec0883b453eabf0a673f6e3ba8e451ef4748342e7b7caebf3e52b0648aa61","plats/R39.webp":"d4bcddd7d05345df235095cb2a1697f537daf14324283b39ee9b6b0c5381d147","plats/R40.webp":"b80a7eb2752ef2df3afca1e502e505b6bd91dead357a858d77b6b07edfb1830d","plats/R41.webp":"d6296fd1d1317d7cec7f8fd7d3cf2b3134cf714c57d01d30eaaf278237035e77","plats/R42.webp":"c7d560d9c57611167351a39dcb383edc3527ec952080714565da27b6d67949be","plats/R43.webp":"63ac8fc1d0cd3d6ae32181560a4036a295fde8ef9c84145f0ea012234273d935","plats/R44.webp":"f5c222af77eb284accf25cda50d7133ff11b72603432f74127f788cf3a1666f8","plats/R45.webp":"39285bb0bba2b3cd72d8fe03d7c97551b634f99ad6dce789eceefdb26308db4c","plats/R46.webp":"07122672763fec16b18bbfeba7857e5700a4725d50dd1e4a6b28413fdc9bf3a6","plats/R47.webp":"6d6cb001570c104482c792e9bbca61a7464cd08590d37a26a57271a4a43b49c0","plats/R48.webp":"fa1e358c9b1e5c11b8b7caf4cd569e3adc849f60593fb4396bd181e1c94a6c5d","plats/R49.webp":"05e03ec7d9a9104dcb86bb6b87ef89f1a41a2eead3b924b20c8afb17ca563adc","plats/R50.webp":"c2e63cc173465cadcc77dcdc3153b0fa534bf11d99ae7b90f6786ba3652cbf05","plats/R51.webp":"46f838974fd2c34b2adf6871d1a1fb90ebe2187bbd09ff14a29551b132885abe","plats/R52.webp":"d145e32bbfe94a1229bf73bc23ea7a1760de89e2534ce0bbfc82818710a41dda","plats/R53.webp":"19ed1ef8e8389ca0a64c8e58a20f5f0807215c5ebb6b5df994caa9d1bc364585","plats/R54.webp":"ba61a66ff0db6a97783109f55058e3999de978b371183945129f908663953dcf","plats/R55.webp":"f2d0722a52aefdf5444bcf0cc85544ecc61cec0b8f3039118b17909bdcdb3724","plats/R56.webp":"ca56a2492bc2b1950a64ed78dd1f7573d29bbace84fbac03b0916135157832d7","plats/R57.webp":"9ec822937a438b368a24200acbb0aad9badef0705357c31683ca98b22af4845c","plats/R58.webp":"3e57ba6df65315bc4a5bddc62b3f1d04386e18a438290bc18f9cbb6266cf4b4a","plats/R59.webp":"e8937f559763259f8d2126bc51aa4bb7bb644b8e565fb3b2bec58478cf1ac1b7","plats/R60.webp":"71b45165bf4e99621a08c696c410e6d9340eedc9a1ab93e4eedd1a1f64f6c15e","plats/S01.webp":"dffc3b89165fa8d9625f2a7aeb2f739cf51426195f41e1a5fe1cb10fd3a401d5","plats/S02.webp":"841e105981fc96a924a4838934462343deb4394a75af1e6da823c6c7b7912ad3","plats/S03.webp":"7010e64329f142dbc74375b4a4e15d4006e6ddfc365e080103573ddfd41d70f0","plats/S04.webp":"cc648c54a1e23410d81a41a5f879215cdd9d38316b86d2baf6b4552f01986a23","plats/S05.webp":"491f9c8bf6acbeed70b870ee27e9a84b4b81533fd1bcd9ed7b95f0d6ca83f690","plats/S06.webp":"04e6dda47b06b7e1015284803e7c615d8f5246214d4e4ac2b8aeaa4349b11d3f","plats/S07.webp":"5da6e61840583d1419cc35435fe16f29e3ae13f1ee97ab09ca3dbbc37d03c99d","plats/S08.webp":"4cdc6696bcfaff0a1898bb53ece752e01283cd9124a42f1dea41014081b0d62f","plats/S09.webp":"ae5d50905c30081ea5a69ee73fe438fca8b0ed92ae53679939194d66357c540f","plats/S10.webp":"51ff7a832ce34d6a2372a1ca22fa92f38c0023468ac0f0af420849b8e5646429","plats/S11.webp":"022781fd20222762917712681926b3bb58883d7e60291bb6e2de112e3f4ea58b","plats/S12.webp":"15a1a4c44f19b29fd2483c10980690d6c870612c160821a76403ae3723ebde85","plats/S13.webp":"9ae3deb91691fe1022bc7c7661e91f9dcd3ce993141b86dd6cbacba1f04a16dd","plats/S14.webp":"94bfa579519af40aa8be01ecb538f19a407c6497850ecd301dfe2dd396d8edcd","plats/S15.webp":"47d0a771ff13e0b775637a1de2e0e482ac96a59ffd68e74a4f1dd849dc73c02e","plats/S16.webp":"58f8e6a8359fbe09a41e49455109782f33aedb1f5b8f5191803137d2ace91892","plats/S17.webp":"47a5fe4d98f06f34409d95437e8263dbc0fac06150e60205aaa87a051dc68eb8","plats/S18.webp":"ef6936fee5f387e32b24c0c3cd324833ad6617ee6669f9b01fa8de01ae9f45f1","plats/S19.webp":"9cf49ba2e9c6ed99031a84c1551ac27ad2c71ada80723f78662d75c382af1396","plats/S20.webp":"2afda1afe6a479591560cd826fae841bff0e5ccbff5b1337fbe33ed622de292a","plats/S21.webp":"233244bd0e4f57bbf5ac28763d03d9f306466e4945f043681c3d505042c29102","plats/S22.webp":"d72597aa8d760162b973e657a4749344088472b450cbbd04a9f713f58b7dd05a","plats/S23.webp":"87666ed30174b24d0ca355bd9966a6ea3e69c4f4693122ef02c0b302cd22e7c6","plats/S24.webp":"ae94cfaf6bb759a5a24e009682758be17a1b7b4f7b047719154524ed59fb2fb7","plats/S25.webp":"3d18f52c3199530e339dbfebecaec0cca989745e29da7923e5c597170792e7a1","plats/S26.webp":"eb21996afa4232bc934355f9d90bfaac270a2d21a5cc354bd61b7d3cd0af5d14","plats/S27.webp":"469402200a26b9752af80694ec783bcfae9898764d603e6a4ee14ae584a4298a","plats/S28.webp":"a2ea0bf0d6d8145cd33982df526acf3a94d583b7ee87f1fd65b33c3fad4ec195","plats/S29.webp":"d1f572ddd5fae697a447231f69d69f4e86fd665c1294db45b6ac6d4540e895d7","plats/S30.webp":"e5f9130ff98c0df5f72c1527e4bc26b62e612e0aa9dbb93dd7a36bd420901714","plats/S31.webp":"a4b1a9e7876df91b54bd3f592fedee31d839092ebecf00637504236ca55467bd","plats/S32.webp":"a12897a8fa0a82bfd3014edaa1bbd882d9145968a09e4109b5894816152e6205","plats/S33.webp":"06a572fa6535ec1b263d30541c4d189ea5a5c06c9d979d95b12b1966251e91f4","plats/S34.webp":"5997f811d8c6d3782c1eb32839e3c1b42b301c689dd3673743d10201e6723efa","plats/S35.webp":"05dad5d72f1a7ddecaf7c7aa29ea3bb6fb020396f3de6bfa9951b9e3b29ffa33","plats/S36.webp":"32297a1ff9db14ccfbf105973726fdbd0236589c1f51c660083bdeb4a81e07aa","plats/S37.webp":"3ce4dbc24fae9db6dd80f86b5e1b29b2b0369b5cb04b04cef20553a5a54f2467","plats/S38.webp":"ae421ed18aa9e3f937db9b2db721073bf3cc933fe132809a27e1862d09dded2f","plats/S39.webp":"3e699184df52917e501b8d59194738c0213794358b9ab51d256b1befcf07074d","plats/S40.webp":"37d286d687f5811a3948549206bf95ba39961a618fc26749a30aeaa22db73f42","plats/S41.webp":"f3f27d03a3efec1c56ccb8eb1c63b23df429d490197569fe36b1519d1c14da16","plats/S42.webp":"dcf985dbe6cf235cf809994dc7bf3a3f882543b3eb4f41d7138f6c55981f416e","plats/S43.webp":"e9e31faa9902e5ce15aeb05d1cec6d90a1be3dc2e9dd3f3228d02e48a6be0af2","plats/S44.webp":"a04e2f1f3b0894561bf541c6946725a087e6b09eb2faa371ed12f613b80c5468","plats/S45.webp":"1f7a59421c18db04a0d2cf5f7b507e4bc470e339646d5d02c417ab4aaf2d77ac","plats/S46.webp":"0c8a55c62dc02d4db6b5afdff2c2bb68ae737862bfc815ffd67aaa7e34d5c2a1","plats/S47.webp":"c52cc8370d356d3a2689fe2e323be98fcddcb7189fda1cd86b4575ef085271eb","plats/S48.webp":"dbdbd98ab71faa7b2efca01541e21de8c5e8bb6c1f0511ec711892bc2d026f30","plats/S49.webp":"436baf7980e4ac5ee4a5ff2f6213a399def2c426689e9b94115b7bb58cef7814","plats/S50.webp":"5d62912fc6ca9df062311468dd4c9753f25596c0e8f54ff0cc14824f810651ab","plats/S51.webp":"3956c6c2ee5b598e165ad1cced0901d8c91c16aba889543fa29ae831f4c77eaa","plats/S52.webp":"ad1ef13bfb96cf061b1832898d72f07ea468a02cddd1057a860b15cedfa124a8","plats/S53.webp":"40e1ddd088b5d5b4dc1ada31c6784e7c950d55fc820619c26555ac3b390149d9","plats/S54.webp":"cee6220ab056cf1a1dd1bab7c4a471c954c128ef0665fbea5b7511f0ab39b44b","plats/S55.webp":"747f8d051d70a8fa6d7bfd5df310dcc260579a0a337c2f1638a9da6a47a2f296","plats/S56.webp":"603187a2a96d1e23eca7db0d457d2883f0958e248762fdc9a7d10e06239a72f1","plats/S57.webp":"3f130c363e6e2586ffb01843c074120efc4c43123c4f3f47a8a8bb230b2751bc","plats/S58.webp":"34e6476d5723abcc07bf017d90b33770d0c1320e29a82253706757ae3c8a7dc7","plats/S59.webp":"7e7640f9536da23576ed514a40272d48072b4945a782d469e99f90394a78521e","plats/S60.webp":"b1598d887b88319f1ea3831a79e260ca9c3e8cd3c54097969cc19722973966cb","plats/S61.webp":"e144c88e0bfcf377c7a6391794a2e1aa5aea57f6747c09c4a238f647964fde1e","plats/S62.webp":"a169051f1812fd75b21c51f2f2d6b1bb1db94673292b267db7946e27478d7b05","plats/S63.webp":"af42ff73fb9b164df6be792a569c245bee074f0d041bffb9bccc289da764fc20","plats/S64.webp":"3160d113cafc47a0bd6756c08fe200cea897505485ce5fb54988c05b32edc822","plats/S65.webp":"f604ae7ccc1004ca7aad7252879e9592ed4b60b8c86c8995e8c3a2033575c445","plats/S66.webp":"ac4f60cefebd3dfe47747431590916ad13bd3e7ca16421da9649fcfd285da70b","plats/S67.webp":"8bebc44e128a0dc103e9cea93b259c179b1c8e360fa901269d477750a06603fd","plats/S68.webp":"3d2af6e724a1229c677678f423d71042964fffb527ede7c503e5b4c1dc933227","plats/S69.webp":"969ca11762e7f6bbbff36a7bde85d34b99c3ef3dbdab1359749f2ae7dd9823e3","plats/S70.webp":"e7c466e42266f8b203430c489ae6ce86a7d5fdee93c259cc13e502f5116f9aa7","plats/S71.webp":"101e48eb7dce192304ab707ee6c7c600fc592076e62dc52f61104537fa839496","plats/S72.webp":"78524cf9094f066fa22a269508d43a981fc2df79f6eb1e33b192d19add8a0933","plats/S73.webp":"e516ba8c9bb696208c363a6c59c00373ff255f1830c087e8dd0153a96beed412","plats/S74.webp":"81e496bf3881a4337e12c2836ee485b71ac796f627429df8babe3142aa1f1710","plats/S75.webp":"0d13bc770ff5caf44acbe36f09c866e18f6aeba543c1b4761c521b8d24ac1dd3","plats/S76.webp":"aae623374f9498c73f773e526b660a1e2a816a012378f3879b93308b8a149a55","plats/S77.webp":"4175f1a70477729d5f966bd67bfee04f1f229a005678ec52f2733529a255619b","plats/S78.webp":"a728c8374e03215afd75b8ae114e6abfcfca6f8fadf5de3a51ee71408f201dd9","plats/S79.webp":"6115928267abceb096a56a687527987012b02d70766e9a5815f7cc0d5ac266d7","plats/S80.webp":"c87dc97dc43f3e14be28be54ebeb78c78c31875593eaf6daeb7ce4e7f3cd6333","plats/S81.webp":"fa37bd8a444be4cb9c83a6879f5d90c7aaf98d2efcd5d1d0e01c0f837ed72817","plats/S82.webp":"9d7e0ecec0c020e823512cb1f6f325443501f8aa7d6117040c82423b3857c984","plats/S83.webp":"94427b98e0119925a8f547c32ff49f07a102d79048fe2ce508ea36fcbad1f93a","plats/S84.webp":"7d3a8757a3e54a7dbaf3688813772248e235326a0d8b883d024d4095927cbb61","plats/S85.webp":"4df5b2fe8eb311f9b4f08b5895ffcd19ac2166d71d8ff1425795dc48346d99d2","plats/S86.webp":"8d4b2f36f591ca6ba2c751d6ac2caedbae6de0660746bc96b0e19db440e13554","plats/S87.webp":"e1490e3de6319ae87e1d2639e7dea540754cd67c1594eb322493ba6da8be953b","plats/S88.webp":"87374c0bd4217a295ad247e00424d3cbde1ec068f793c029355e3b2e7b909a38","plats/S89.webp":"43bd7eb27e149e3b010fefcc2ce1441ce908b27d5d6f3213c51c349e1044590c","plats/S90.webp":"047bf5c2e7ec8760636223591a1ab72a1c0b3c1c25fecac0435d9d037219d4d4","plats/T01.webp":"44f20c6f7c7e0fb697a6d8a3d93c706dee2beb0d6f960f6407f9e4ee297be0db","plats/T02.webp":"363127fce16cfa96799816f30e8aa399403cf816628f63007693d19f233494c8","plats/T03.webp":"3437d36830cd6afc7bdf54953f343f86d52af7f2ad9062801e07d67fafa7d172","plats/T04.webp":"7ef0aa56b488b190396bc802a2f2fa4a462ef9df7bb167cc70954d9c8a68208a","plats/T05.webp":"9db48eaa8d3f91143d993f3f0d13c7150d773e654a800baa4f08b74be7b1115e","plats/T06.webp":"268bfd2217e19b3d205e75c16662bec494699e8b779f66c51f2b7b692286e1f7","plats/T07.webp":"552f221591b7c3d50460b3ad49778ac12a143ecfeb987ddc3f915598a2b99c07","plats/T08.webp":"59658b31e7ae05837b47b859a809b33a94cf79c44708894b19fe0351d0ab01c2","plats/T09.webp":"1fffad19159bd19ccb6f603ff65c5de52969139a444243ffcf657ba731c92b1f","plats/T10.webp":"eb89c37d9669a53bc4db19de20743036e66fb683c701aca358fd507d2b784847","plats/T11.webp":"648d29efb5b3bb1c26e2aa98eecfb8b9ffe8fef939ae69cfc297f7c6bad89bcf","plats/T12.webp":"7d3cee679af4d48b017f387cf30cfa16344c076f95f0a13444327b4f242a723b","plats/T13.webp":"89777ded688ddbeef855f129480e975f09506cff62c16fcd199b15345435bea3","plats/T14.webp":"8ac1698c420eb4525ea66c4e9037d2b189d26eeaa567fd18cef3535cc3b18814","plats/T15.webp":"982f91658f397e091d5209cf277e748ce50bdb4b4809c224a7f0117d0af23aba","plats/T16.webp":"00367deef4b024a85ae7da00d253d336cfc6f855f9b3cf072343ac53508a2e89","plats/T17.webp":"8c460f6122ea5c2d58b86e615c231850b5707104e66db4e74591c8ded46d8094","plats/T18.webp":"f81202be29ae5b73c404258fba07794c3b691ade273ef853b184c19f1cb64c08","plats/T19.webp":"faa459d3ac8be1f7e323fbe5cb2a398fb2672ab58eb4ebf0a4522414ea7489e8","plats/T20.webp":"2a2673e9339df5fca3557e0f02fa98f4eb655f698949c9adb4d53ef803ff8df2","plats/T21.webp":"c5979c6aa7be7e206681e7361b76c5fa152403abee3c4e1519fa2621c670e9c4","plats/T22.webp":"871a1d3c3652e3a7df781dced8e7f91b58ebfbfe02e97cf9134dc7552985610e","plats/T23.webp":"c6f612bb3a4398bfd0ecc87e18fc5f6c8af66dda6807dd08be511675b1b53003","plats/T24.webp":"0fcc18f2b2c5415026ad2efe3abeb6af77114b9ba9550b909f0f5eaf533b3482","plats/T25.webp":"83217341259f693a2d722cc393eab4e274d4bae91baabaa22202f97c7b45986f","plats/T26.webp":"499d8aa83a88d69011fe792126bb6d7014e95ba60313a9371e915d4ea7742601","plats/T27.webp":"d15e1092d5719b9f37ba412efb98aa0dfc1983701e0b140c0d4434c6a2cd71af","plats/T28.webp":"db3276e8b5f5554ebf2c0d2049a2a9c6d8d2cd403200c167aad155ddc144ed3b","plats/T29.webp":"e6bd39ab1c903afba0c7f44b1ba82e84b96dcc55242c36e6217231de9bf84741","plats/T30.webp":"8666ed266cd5970d30e709b7ec4dc1c433b3d234e79d9c06ed41f2c30907a2f9","plats/T31.webp":"cd9170126f96859be6ad76aada17963a8292d3a75330682af58f69f3aca71f02","plats/T32.webp":"c78ea850a239f3e989a44f11ee53025570106aae207691f7db6447b96db6233c","plats/T33.webp":"0577807d79f97dc2e01a0853433b74a61fbc0a8f49a1e2529594d252a8bf1918","plats/T34.webp":"5cf4ac5c92e1a3f29ea95cda5cac8a9cdb5f8780e06134f99bee90a7aee782e1","plats/T35.webp":"7579214b221dffec458800aeae642dcf96b41639b9dc2c6935cb51a2dada0080","plats/T36.webp":"b469ebba688b37804d6d39cc2cd0b9a427d71e47a370da183166ad43a3bc4d7a","plats/T37.webp":"f8272542712316d373220720cd31614a0d2fc201f0a3d65719fa4b7fb533cb5e","plats/T38.webp":"ff60fba965ac97901b6b6fbf2e2e50990347123239251d61e962b1b878024b5b","plats/T39.webp":"99cb81fb7c9cde47751eca102ed281f86cde9b46b2e3c1c594fe1fce7ae5d29f","plats/T40.webp":"42039d37ccca8603543e5accb97df724bd6dc31b26654abeb97272b163e673d0","plats/T41.webp":"c5670ae95ddf38d06ae6145d9fe28df73c4fea9ef2e4ef4df29542ae4d1a07a9","plats/T42.webp":"f10ffd2d324afcc278fd22093b4c221032bc2041e811ebcbbccc66beecdadf58","plats/T43.webp":"39e134d03cf922217d999d3271b0a8e2ee5dbe2074c46d90ce9c6fca20f18985","plats/T44.webp":"1dc3504fdac8ff5d5ce4c700119b880cbcfeb1a3ce92b07e499242b9a0cb446f","plats/T45.webp":"a7688bb0443a315dfbe88662bf4af7df85f19ebdb592fae95e2085d21531e92d","plats/T46.webp":"69f9e1a7e853e218564eeaf0f87d41e978880f6faaa93acfa0ba0a6a7ea5f907","plats/T47.webp":"4836eb38f791aa857bec76ac2e1fc8479301842121793ec8e5383788788d2935","plats/T48.webp":"ad72cbe18379c27404e6ccad4df8a7a36627a3eb3317f2a79052ae718c456cba","plats/T49.webp":"c12bd5537feabe792d35de66d997dfe9021d0583af0f3468b1412e482662a7ef","plats/T50.webp":"156918307382e50e770a1a811962547a96cb89db82946a42080d78ae17d0bec1","plats/T51.webp":"7274a9a1f90ec236ffd3f011acf613437b8ed45e430a3a5b3c0887b6ea75dd4f","plats/T52.webp":"9435ff3fea5d0aec94e35a1425cee7f347671f9d4a6955a597069b2cdba0b573","plats/T53.webp":"dfd0a6a4cf16e211c2c5ae0ac6648fdda9d14405384e3cd9881625187ce47b90","plats/T54.webp":"b13c39a7ec06c62932353f47040a7de88a810430380f35e1a00d709ae7fb991f","plats/T55.webp":"c337be255de3bdcbb7c2904f47bb556653a3438450df29c4a46dd52bb52e4661","plats/T56.webp":"f9edb9f0eba621e75c0b3a95c80df6992545b988bb5c2218c479d32ffa5b5196","plats/T57.webp":"0f63aa03bde51c6531327130a55001b9a1ca2e5b538be52081ccb5ff787fd648","plats/T58.webp":"dab3369846a6374ed90a4e242c4b30ae7dd6427522f73b5a7ad8420f0a1e537b","plats/T59.webp":"bdf85efd39aad611df1b7a72ac67bd83f6e2f41ad53c7772c54b61e52396b0ec","plats/T60.webp":"b6483ae24124d5e2a9b9fc1877b7253c7843604341b50e8a063ff348e6cc6d03"},...{"annuels/cadeau.webp":"edca902c089415cb93e35edf9083b860124e40b300eb787a69a023daa5b975fa","annuels/calendrier.webp":"7a3999c60b6fdfeacfb758ef7442405191b1abd635d29441f33059d75577a1a7","annuels/chats.webp":"76f745482f22edf5958350dc90c75af7dc0d8695f3e746e1a12366a0b190c383","annuels/chaudiere.webp":"4948204ef9bc6c66dd7678d7cc496a8773b137403fa6d79995f9964f3505e10c","annuels/clim.webp":"b95917c2faee6d4644b7c3c9063721bd67f5d32bf8657d06c8844d57548c981f","annuels/colis.webp":"5df17844e812f83c13ab62efe8e231ce330fbd7acc5e2a006d9717ee3f2530c8","annuels/controle.webp":"6aa4ebc4b8a4bddb05da82a7e5d27474a438c220519d3fa6ab993f409b322329","annuels/eau.webp":"2aaae7adbb0cfc70472fe07bf101eebf5ac6c58056f71c32f9a1196a0573add9","annuels/ef-ciel.webp":"87bfcf2f7a72f3bd62589a2abdabb4efb8e03fd5043c526a4ea791f8cd06419f","annuels/ef-conge.webp":"5f024c21538bc01b3ad042bbd3c77f50129b4cc4ec1ee9291a0d5a4cb7f715ef","annuels/ef-famille.webp":"29409986c94b3e66f683693462f1ff0aa92841c3fbbc94acd360efcf3bfc48e9","annuels/ef-garde.webp":"8074d4ca933dd592b603762dc1535f36e24622989c381f9e044264f19ca0f7fe","annuels/ef-repos.webp":"f66fe9ec0374067abc18a135c7d3d97b20590beebbdb8bdaf7403becf2e1d31b","annuels/ef-travail.webp":"5f2f76601190609770b71b31a18cbe79e50a2a4d7e3efa2dff14274de9dfc302","annuels/ef-vacation.webp":"d868c7f23c47ad4294a99000a25bd8080ac3eeec5bf3eb2b247e78d5512af82e","annuels/electricite.webp":"b688851fc714028e4c816615827c2fa0964cac7bf2552c66868fc7e9125f05af","annuels/fosse.webp":"37a428ca90501a3cfeb970180928ca7c30c5bca1ed48ce5b6b0381dca781a9d4","annuels/ld-calendrier.webp":"0bfd30c30ca127f17c34b1d715eb44487952839dd9d1095f49063c04bb605511","annuels/ld-entree.webp":"0fa4ab2c038da017880c043dc3f13f1cd3b58327fa349a71a6cc558ea11153ed","annuels/ld-large.webp":"6993515166ff409de366edcf5be913e33f03c2238ac3558f21a9641261ca9ce4","annuels/ld-serre.webp":"8bf1c962cd3d0474ae3376ed04fba9aa016e885e03fd2157a8900330529dcd81","annuels/ld-sortie.webp":"2403e4355d84852b9e3c6a3972b03727d83a8b0b7bb0c25e96bec051214e3f91","annuels/maison.webp":"a22121774d41960e6ef99f466fc966e7d97903da8bb14d62b672a7fa20ba79b8","annuels/moto.webp":"13ae0f0ffe314470a56216b5758297a21ccf75bd16c5a31adf62992d64e6de3e","annuels/noel.webp":"de4d7f027dfd7f56341a950846db30d475d9b1c8dc02c4291bbfca9d5354feb6","annuels/nounou.webp":"12fd7f57dc4994fce78da57ab34e11460ff697c74a65c7a8ec3005077c69cb24","annuels/pa-10ans.webp":"46eb8334178a9559ef94fc28f6b5023ca0d1bfef0c30c8812f7e73c6927cda86","annuels/pa-bas.webp":"46074d73d8781d732e8545e7d2741362fff5a24b0cad34644f1f13f886711ce2","annuels/pa-bourse.webp":"47087b22aabe88c08580c46309443badb99906656745701035144f6fcbffc2eb","annuels/pa-comparer.webp":"5a1217ab80311143f9121f95010949cd42099ec73bfef512772a01fcc83fbf0b","annuels/pa-compte.webp":"d1f8d942431b32dddde01d3a386c4a662d41d380b64a0c08910b1d741d3fdf23","annuels/pa-credit.webp":"29676695f3f36e7eb38b0bb09f2bbd4f22256a31bf717f38cf94d97123ba8420","annuels/pa-haut.webp":"aaa4b43713179d31e20c25f94d6200a10a8d046bd6d08bf5a01d7cbd618db974","annuels/pa-livret.webp":"3931f9d743938bc7e686b5b5e74f7a7539157c6c765926566ffde5a004072ba7","annuels/pa-maison.webp":"35ae26b7e3e97432f3c5ff6de04aef1601cdd68b4d2de72a247e328d44cd79e5","annuels/pa-milieu.webp":"cd3a6553f9d8f62b76c9646558b3ff00c25997a3396bd13f7c9b041e9e1b5505","annuels/pa-moi.webp":"37b1d25017fd94c725361f4fa10ac88337ca3954ac7e091f81f376ad7f3ad272","annuels/pa-nous.webp":"f64991ef553a7dbbc64999712972ad1f9c349a01f158334c8483add349a3a0c0","annuels/pa-population.webp":"14cf21b898ec15b00c54eeb3d4de4991a2d4e4b33593842688aef6375475e850","annuels/pa-successions.webp":"3bafc75144fdb1e19115d3dd952e05bdc0213c7eb218520bf7d78ca4e0021fcb","annuels/pa-taux.webp":"3e273db0a8228b33dd1eb22bb322bbc4fdf518921d2bf82da313cd29b21ad07a","annuels/pa-travaux.webp":"df1044445a6f898249961d805a414903260d1c4921b48cfa7a324fcbc65ebac3","annuels/pa-vendre.webp":"1c8676784e1d1a0f368e0d64f2c91b6b79e36ffb03d0f8ae32d2a41b54857bbc","annuels/pa-verifier.webp":"a0f5a083dd7bbd9940bcc9aa1aaffbfe12b7882099c64a13733c57dd4ea61efc","annuels/ramonage.webp":"6844e5ba2dfa6b023209f6215dc7f457b56d6e3f57213322146d1db85818c5a0","annuels/sa-aquarium.webp":"317317646a190ba44bf15c859bbddfd7b29642c4157a861c7e9f5d9a7ce5f5a3","annuels/sa-chauffage.webp":"49196d951f5527c4e894dc179f9b1a969fadafb31c41adbc2d797429d7d2ec18","annuels/sa-lampe.webp":"8ad3f3551179d25047b3dfbcb8e78d478a70a5f70c3cab5fbe0b597fa8672922","annuels/sa-pourquoi.webp":"f131204c522b4529221eeaf6c992c48de26d6b343b055154788a68f878f5bf54","annuels/sa-tele-eteinte.webp":"81a8bba9f7d89271bee6a8ecfe8e0448bb95b9f4ff986a1798915bb7d501fcc1","annuels/sa-tele-oubliee.webp":"ebea3bd7fb056736bb78eb23ee85e238426b5450fd91430b8499e9a45362299c","annuels/sa-tele-veille.webp":"e091335f1949d9a5da284517bc30693b36278947c4896d042de5d51960e42d39","annuels/sa-tele.webp":"dd8b98e7dcbf62f209a64cd1b4a8c0a99ae276aa093499d19987c7dd2b5a5ea9","annuels/sante.webp":"3d21ce4d79cf77eda741b11ee3162fb1de8c952abec8dc7dae801e2036ad9ba6","annuels/sl-maison.webp":"a1b8d361b10859886a7b06146b2d93b25b48e1a7969e07aac4595ca16cd0b6de","annuels/sl-nuage.webp":"1db54898e3a36e9a772f3b252e658adcd6176c23c3f86be535dcc1960069192b","annuels/sl-nuit.webp":"f7e54a149af2c1e90e706d465d0d679292b5d0c1e82b62e219f0dbac6afd88f3","annuels/sl-panneau.webp":"75305063a18244a41a98385596af68def6d1dbbadffcd20441aaa79bac175b20","annuels/sl-pasmesure.webp":"83f76583c6b01fb9978e474ca6287cff26bb2d5d129291f0bed1fd787008df29","annuels/sl-pose.webp":"b5d2d62dbdcc00b3c723dbdacd99d25284a6b872000e9ce7ef059039fbd87aed","annuels/sl-record.webp":"e51562a06fff78d901652a183f91293c79ba1f3d2a76e242890ce8be0e150732","annuels/sl-rembourse.webp":"d89a6b96d353dba0c6c27e97147f47352fa06c546324a47c3a56e42171736556","annuels/sl-reseau.webp":"a294e46dc379e3a8ce52b10b643bd061c8c8249255f0ca04973727421ad64ba9","annuels/sl-soleil.webp":"1debcc0f83870bfa343f2503e6d143d1e8112e7d3cc4fafb41ef8b2e59b2b45e","annuels/so-attente.webp":"62f01ec472aa8cc4bd0a3c49d6911d63478f7d4d1177baa9d79cd5fe753fcf9f","annuels/so-creme-fait.webp":"9898af762af8575fee2cce37c71968b7dd1103890f3f1fd10e62e1cc84800085","annuels/so-creme-pause.webp":"dbbdaff515abb597f0b15fd1d4cf0f7c1e85520ef17d516cee5b288f6cdc7a8a","annuels/so-creme.webp":"786c59326ddb6538d42ca116cedf1db0833a5b24aa3dc953a0be74aa4a20ae21","annuels/so-fait.webp":"bdb27f98e1aa6b77169e039fd4ea70dcea99a4c5a5bba5b1f15cba84fa729417","annuels/so-fini.webp":"9362e3f976c7c02d3b0bc11148993f43420af52233545cbcb86250252ba746ae","annuels/so-flacon-1.webp":"9e933723ea2a9dc2beb8a525523b793c68bd5c21441d20bcc2fc44b06767a12a","annuels/so-flacon-2.webp":"fd60ca5c3f3b97b5c8cda1e45348ca4a103e1a65a778ffcc45b2f115ddd6a4f2","annuels/so-flacon-3.webp":"117ec138dae160a8b7485eea7d5a4a8c31e21d270417d5bf4a300c3a9c9e4c22","annuels/so-frigo.webp":"a04a1230dfd72aaabaf08e8e23b3c72d8ab124c3ce927749b985981ec39f4408","annuels/so-gouttes.webp":"308b173f34e10d886b686ebadea757641f5b739e7f212aba8037b58df9ea5e86","annuels/so-langue.webp":"8be262eb67117e9df3a09b428eb327a003fb0b753c3b62e47d6dde4f4cce8040","annuels/so-oubli.webp":"58637eabd3f59842f17d920a8a4398f9d5b9ca00be7330983de2690be4137c04","annuels/so-pollen-1.webp":"e3e67bf53dbed894e618e93864f634532d86891df04f4889cc9c430ad60b96e3","annuels/so-pollen-2.webp":"f64c51c4d210319ac3117c259ac65cba27ab7c66ea06f1a5d20eb1d4bf49a835","annuels/so-pollen-3.webp":"080874046439bf9a8eac1f9a90c6f5b4fcc2d31deff1c3341a8992bec929b3ec","annuels/so-renouveler.webp":"1907c95009b8e00068999fe2edcb448cc6f6daff862c9da9ef75b770e5cce6c2","annuels/so-rythme.webp":"26b379c7d65316f2a3de83babc5845e03e9193906d6d1804f164ccbe62d2b117","annuels/so-serie.webp":"14cd69df9bb90df12eb61722284be19841cef350a25fe56bba8e58ef3501c0d5","annuels/so-traitement.webp":"613d84bd8df68d0bfd523e3796a4bf3026ff7256383d4dc4bac6c1f2ba25cfee","annuels/veterinaire.webp":"25d88a36b99af7171d005bfcf60eb98ae70e64f7884b3a05b7ce3083dbe40beb","annuels/vo-activites.webp":"5d3f9f3d5d24b4289ca7206c6680fd2a87b4bd40bf13ca0154adcf4e8181d8ad","annuels/vo-avion.webp":"dcb2454ff1485ef19c675bd83a25d0988aec6be1e137b8a3f82266db95356b45","annuels/vo-logement.webp":"71d6f402bf7b79f3ce3fb95c72d44473e95cdf6a3fde6b4b775976ea59652ed6","annuels/vo-manque.webp":"5c8d1300678aad98ff074abfc18ede47f97739e45dfe4f1dd689db69a9003b89","annuels/vo-papiers.webp":"ff3147a673b9499fbd99876426b2c19c82c2dfef86cdbbf08a6615661cd696b7","annuels/vo-paye.webp":"b7d1bf75723f5a82048410588d181cce29823fe7d88861e6b537652e999c054d","annuels/vo-repas.webp":"25c32e38009808ae0394ec4c80efabf5bceebf19b6f4928042444daa2f9a90c6","annuels/vo-versement.webp":"e7e73c0190864bab27d60a1284a53cc30735ec73fa52d68e94bccc2e8cdda9e9","annuels/vo-voiture.webp":"c8de6fcaa8245a931ad711fd36463059f5a338caa87008faa30e9e6381018e2d","annuels/voiture.webp":"efbbbb9733c3b0369c94381d12083d8c5dea064359d2faa31a59bc4266fa3c87","annuels/voyage.webp":"d54f31023cbe09814a45f947daef76c720edcb065ab47e39bf6415d22f6c64a9"}}).map(([p,h])=>[new URL(p,self.registration.scope).href,h]));
async function lire28(url,catalogue=lots28,stock=CACHE28) {
  const cache=await caches.open(stock);
  const copie=await cache.match(url);
  if(copie)return copie;
  if(!actifs28.has(url)){
    actifs28.set(url,(async()=>{
      const rep=await fetch(url,{mode:"same-origin",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-cache"});
      if(!rep.ok||rep.redirected)throw Error("Animation absente");
      const bytes=await rep.clone().arrayBuffer();
      const sig=await crypto.subtle.digest("SHA-256",bytes);
      const hex=Array.from(new Uint8Array(sig),n=>n.toString(16).padStart(2,"0")).join("");
      if(hex!==catalogue.get(url))throw Error("Animation invalide");
      try{await cache.put(url,rep.clone());}catch{} // espace insuffisant, la lecture reste possible
      return rep;
    })().finally(()=>actifs28.delete(url)));
  }
  return (await actifs28.get(url)).clone();
}
// Préparer les illustrations à la première ouverture des menus sans bloquer la page.
// Deux transferts maximum en arrière-plan. Un échec réseau suspend la file jusqu'à la prochaine ouverture.
let enCours7;
function chargerPlats7() {
  if (!enCours7) {
    const file=Array.from(plats7.keys());
    async function remplir() {
      while(file.length) {
        try { await lire28(file.shift(),plats7,CACHE); }
        catch(e) { if(e instanceof TypeError) break; }
      }
    }
    enCours7=Promise.all([remplir(),remplir()]).finally(()=>{enCours7=null;});
  }
  return enCours7;
}
let enCours28;
self.addEventListener("message",e=>{
  if(e.data?.type!=="mb-animations"||e.data.version!=="2.8.62")return;
  if(!enCours28){
    const file=Array.from(lots28.keys());
    async function remplir(){
      while(file.length){
        try{await lire28(file.shift());}catch{} // retenter au retour en ligne
      }
    }
    enCours28=Promise.all([remplir(),remplir()]).finally(()=>{enCours28=null});
  }
  e.waitUntil(enCours28);
});

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(p=>new Request(new URL(p,self.registration.scope).href,{cache:"reload",integrity:p===MENUS?SRI7:""})))).then(() => self.skipWaiting()));
});

// 2.8.60 : à une mise à jour, les animations restées identiques passent d'une version à l'autre sans être retéléchargées
//   (sinon l'accueil montre un moment l'ancien dessin de la tirelire).
async function garder28() {
  const anciens = (await caches.keys()).filter(k => k !== CACHE28 && /^bf-anim-\d/.test(k)).reverse(); if (!anciens.length) return;
  const neuf = await caches.open(CACHE28), fin = u => String(u).split("/").pop();
  for (const [url, sha] of lots28) {
    if (await neuf.match(url)) continue;
    for (const k of anciens) {
      const c = await caches.open(k), q = (await c.keys()).find(r => fin(r.url) === fin(url)), rep = q && await c.match(q); if (!rep) continue;
      const hex = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await rep.clone().arrayBuffer())), n => n.toString(16).padStart(2, "0")).join("");
      if (hex === sha) { await neuf.put(url, rep); break; }
    }
  }
}
self.addEventListener("activate", e => {
  e.waitUntil(garder28().catch(() => {}).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE28 && /^bf-(?:v|anim-)\d/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// v1.39 : fichiers de l'appli. Réseau d'abord (toujours la dernière version quand le réseau répond), mais :
//  - la réponse doit arriver EN ENTIER en moins de DELAI, sinon on sert la copie du téléphone et le téléchargement finit en arrière-plan
//    (la nouvelle version, s'il y en a une, sera là à l'ouverture suivante) ;
//  - une réponse en erreur (GitHub en panne) ne remplace jamais la copie du téléphone.
async function appli(e) {
  const req = e.request, cache = await caches.open(CACHE);
  const copie = (await cache.match(req)) || (req.mode === "navigate" ? await cache.match("index.html") : undefined);
  const reseau = (async () => {
    // 2.8.60 : la page elle-même est toujours revérifiée auprès du site. Sans cela, le navigateur rend pendant dix minutes la page d'avant,
    //   et une version toute neuve ne se voyait qu'à la deuxième ouverture.
    const res = await (req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" }) : fetch(req));
    // la copie n'est rangée (et la réponse rendue) qu'une fois le fichier reçu en entier
    if (res.ok) { try { await cache.put(req, res.clone()); } catch (x) {} }
    return res;
  })();
  if (!copie) return reseau;
  let minuteur;
  const trop = new Promise(ok => { minuteur = setTimeout(() => ok(null), DELAI); });
  try {
    const res = await Promise.race([reseau, trop]);
    if (res && (res.ok || res.type === "opaqueredirect")) return res;   // une redirection passe telle quelle, comme avant
    if (!res) e.waitUntil(reseau.catch(() => {}));   // trop lent : on laisse finir, pour la prochaine ouverture
  } catch (x) { /* hors connexion */ }
  finally { clearTimeout(minuteur); }
  return copie;
}

// 2.8.16 : NOTIFICATIONS. Firebase remet le message ici, même appli fermée ; on l'affiche. Un appui ouvre l'appli sur le bon écran.
//   Un message vide ou illisible affiche quand même quelque chose : Android l'exige pour chaque envoi reçu.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch (x) {}
  const genre = /^[a-z]{2,10}$/.test(d.genre || "") ? d.genre : "";
  e.waitUntil(self.registration.showNotification(d.titre || "Maison & Budget", { body: d.corps || "Ouvre l'appli pour voir le détail.", lang: "fr", icon: "icon-b-192.png",
    tag: /^[a-z0-9-]{2,30}$/.test(d.tag || "") ? "mb-" + d.tag : "mb-" + genre + "-" + (d.titre || "") + (d.corps || ""), requireInteraction: d.fort === "1", data: { genre } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const genre = e.notification.data?.genre || "";
  e.waitUntil((async () => {
    const L = await self.clients.matchAll({ type: "window", includeUncontrolled: true }), c = L.find(x => x.url.startsWith(self.registration.scope));
    if (!c) return self.clients.openWindow("./" + (genre ? "?notif=" + genre : ""));
    c.postMessage({ type: "mb-notif", genre }); return c.focus();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // v1.96 : « Partager » → Budget (share_target) : le fichier est gardé, puis l'appli s'ouvre et le lit
  if (req.method === "POST" && url.origin === location.origin && url.searchParams.has("partage")) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData();
        const f = fd.getAll("ticket").find(x => x && typeof x === "object" && x.size > 0);
        if (f) {
          const c = await caches.open(PART);
          await c.put("partage-ticket", new Response(f, { headers: { "Content-Type": f.type || "application/octet-stream", "X-Nom": encodeURIComponent(f.name || "ticket") } }));
        }
      } catch (x) {}
      return Response.redirect(new URL("./?partage=1", location.href).href, 303);
    })());
    return;
  }
  if (req.method !== "GET") return;
  if(plats7.has(url.href)){
    e.respondWith(lire28(url.href,plats7,CACHE).catch(()=>Response.error()));return;
  }
  if(url.href.startsWith(new URL("plats/",self.registration.scope).href))return;
  if(url.href===new URL(MENUS,self.registration.scope).href) {
    e.waitUntil(chargerPlats7());
    e.respondWith(caches.open(CACHE).then(async c=>{
      const copie=await c.match(req);
      if(copie)return copie;
      const r=await fetch(req,{integrity:SRI7});
      if(r.ok)try{await c.put(req,r.clone());}catch{}
      return r;
    }));
    return;
  }
  if(url.href===new URL(POLICE7,self.registration.scope).href||url.href===new URL(STYLE286,self.registration.scope).href||url.href===new URL(RELEVES,self.registration.scope).href||url.href===new URL(NOTICE,self.registration.scope).href||url.href===new URL(ECRANS,self.registration.scope).href){
    e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
    return;
  }
  if(lots28.has(url.href)){
    e.respondWith(lire28(url.href).catch(()=>Response.error()));return;
  }
  if(url.href.startsWith(new URL("animations/",self.registration.scope).href))return;
  if (url.hostname === "upload.wikimedia.org" || url.hostname === "thumb.wikimedia.org" || /(^|\.)staticflickr\.com$/.test(url.hostname) || (url.hostname === "api.openverse.org" && url.pathname.includes("/thumb"))) {        // photos : cache d'abord, réseau sinon (v1.96 : Flickr, Openverse)
    e.respondWith(caches.open(IMG).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {        // Firebase : cache d'abord
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  // v1.39 : polices. Fichiers (gstatic) : cache d'abord, ils ne changent jamais. Feuille de style (googleapis) : copie du téléphone tout de suite,
  // rafraîchie en arrière-plan. L'appli s'affiche donc sans attendre Google, et garde ses polices sans réseau.
  if (url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.hostname === "fonts.googleapis.com") {
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(r => {
      const frais = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; });
      if (r) { e.waitUntil(frais.catch(() => {})); return r; }
      return frais;
    })));
    return;
  }
  if (url.origin !== location.origin) return;           // les appels vers le Sheet ne passent jamais par le cache
  e.respondWith(appli(e));
});
