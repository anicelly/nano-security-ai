// EVENTOS

const eventsChart =
document.getElementById('eventsChart');

new Chart(eventsChart, {

  type:'doughnut',

  data:{

    labels:[
      'Firewall',
      'QR Code',
      'Login suspeito',
      'Acesso autorizado'
    ],

    datasets:[{

      data:[35,25,18,42],

      backgroundColor:[
        '#00FF9D',
        '#00D9FF',
        '#EF4444',
        '#FACC15'
      ],

      borderWidth:0

    }]

  },

  options:{

    responsive:true,
    maintainAspectRatio:false,

    plugins:{

      legend:{
        labels:{
          color:'#E2E8F0'
        }
      }

    }

  }

});

// RISCO

const riskChart =
document.getElementById('riskChart');

new Chart(riskChart, {

  type:'line',

  data:{

    labels:[
      'Seg',
      'Ter',
      'Qua',
      'Qui',
      'Sex',
      'Sab',
      'Dom'
    ],

    datasets:[{

      label:'Risco',

      data:[
        22,
        35,
        18,
        44,
        30,
        25,
        37
      ],

      borderColor:'#00D9FF',

      backgroundColor:
      'rgba(0,217,255,0.15)',

      tension:0.4,

      fill:true,

      pointBackgroundColor:'#00FF9D',

      pointRadius:5

    }]

  },

  options:{

    responsive:true,
    maintainAspectRatio:false,

    scales:{

      x:{
        ticks:{
          color:'#CBD5E1'
        },

        grid:{
          color:'rgba(255,255,255,0.05)'
        }
      },

      y:{
        ticks:{
          color:'#CBD5E1'
        },

        grid:{
          color:'rgba(255,255,255,0.05)'
        }
      }

    },

    plugins:{

      legend:{
        labels:{
          color:'#E2E8F0'
        }
      }

    }

  }

});
